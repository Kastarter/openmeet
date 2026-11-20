import { i as Kp, o as Mt, r as q1, t as J } from "../rolldown-runtime.js";
import * as y from "react";
import { Children as H1, Component as V1, PureComponent as Wp, cloneElement as zn, createContext as at, createElement as Up, forwardRef as je, isValidElement as lt, memo as Ro, useCallback as ce, useContext as dt, useEffect as xe, useImperativeHandle as qp, useLayoutEffect as Ke, useMemo as Ze, useRef as re, useState as ke } from "react";
import { createPortal as bs } from "react-dom";
function Hp(e) {
  var t, r, n = "";
  if (typeof e == "string" || typeof e == "number") n += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var i = e.length;
    for (t = 0; t < i; t++) e[t] && (r = Hp(e[t])) && (n && (n += " "), n += r);
  } else for (r in e) e[r] && (n && (n += " "), n += r);
  return n;
}
function ie() {
  for (var e, t, r = 0, n = "", i = arguments.length; r < i; r++) (e = arguments[r]) && (t = Hp(e)) && (n && (n += " "), n += t);
  return n;
}
var Y1 = /* @__PURE__ */ J(((e) => {
  var t = Kp("react");
  function r(d, v) {
    return d === v && (d !== 0 || 1 / d === 1 / v) || d !== d && v !== v;
  }
  var n = typeof Object.is == "function" ? Object.is : r, i = t.useState, a = t.useEffect, o = t.useLayoutEffect, l = t.useDebugValue;
  function u(d, v) {
    var h = v(), m = i({ inst: {
      value: h,
      getSnapshot: v
    } }), g = m[0].inst, p = m[1];
    return o(function() {
      g.value = h, g.getSnapshot = v, s(g) && p({ inst: g });
    }, [
      d,
      h,
      v
    ]), a(function() {
      return s(g) && p({ inst: g }), d(function() {
        s(g) && p({ inst: g });
      });
    }, [d]), l(h), h;
  }
  function s(d) {
    var v = d.getSnapshot;
    d = d.value;
    try {
      var h = v();
      return !n(d, h);
    } catch {
      return !0;
    }
  }
  function c(d, v) {
    return v();
  }
  var f = typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u" ? c : u;
  e.useSyncExternalStore = t.useSyncExternalStore !== void 0 ? t.useSyncExternalStore : f;
})), G1 = /* @__PURE__ */ J(((e, t) => {
  t.exports = Y1();
})), X1 = /* @__PURE__ */ J(((e) => {
  var t = Kp("react"), r = G1();
  function n(c, f) {
    return c === f && (c !== 0 || 1 / c === 1 / f) || c !== c && f !== f;
  }
  var i = typeof Object.is == "function" ? Object.is : n, a = r.useSyncExternalStore, o = t.useRef, l = t.useEffect, u = t.useMemo, s = t.useDebugValue;
  e.useSyncExternalStoreWithSelector = function(c, f, d, v, h) {
    var m = o(null);
    if (m.current === null) {
      var g = {
        hasValue: !1,
        value: null
      };
      m.current = g;
    } else g = m.current;
    m = u(function() {
      function x(j) {
        if (!_) {
          if (_ = !0, P = j, j = v(j), h !== void 0 && g.hasValue) {
            var T = g.value;
            if (h(T, j)) return A = T;
          }
          return A = j;
        }
        if (T = A, i(P, j)) return T;
        var M = v(j);
        return h !== void 0 && h(T, M) ? (P = j, T) : (P = j, A = M);
      }
      var _ = !1, P, A, O = d === void 0 ? null : d;
      return [function() {
        return x(f());
      }, O === null ? void 0 : function() {
        return x(O());
      }];
    }, [
      f,
      d,
      v,
      h
    ]);
    var p = a(c, m[0], m[1]);
    return l(function() {
      g.hasValue = !0, g.value = p;
    }, [p]), s(p), p;
  };
})), Z1 = /* @__PURE__ */ J(((e, t) => {
  t.exports = X1();
})), Q1 = [
  "dangerouslySetInnerHTML",
  "onCopy",
  "onCopyCapture",
  "onCut",
  "onCutCapture",
  "onPaste",
  "onPasteCapture",
  "onCompositionEnd",
  "onCompositionEndCapture",
  "onCompositionStart",
  "onCompositionStartCapture",
  "onCompositionUpdate",
  "onCompositionUpdateCapture",
  "onFocus",
  "onFocusCapture",
  "onBlur",
  "onBlurCapture",
  "onChange",
  "onChangeCapture",
  "onBeforeInput",
  "onBeforeInputCapture",
  "onInput",
  "onInputCapture",
  "onReset",
  "onResetCapture",
  "onSubmit",
  "onSubmitCapture",
  "onInvalid",
  "onInvalidCapture",
  "onLoad",
  "onLoadCapture",
  "onError",
  "onErrorCapture",
  "onKeyDown",
  "onKeyDownCapture",
  "onKeyPress",
  "onKeyPressCapture",
  "onKeyUp",
  "onKeyUpCapture",
  "onAbort",
  "onAbortCapture",
  "onCanPlay",
  "onCanPlayCapture",
  "onCanPlayThrough",
  "onCanPlayThroughCapture",
  "onDurationChange",
  "onDurationChangeCapture",
  "onEmptied",
  "onEmptiedCapture",
  "onEncrypted",
  "onEncryptedCapture",
  "onEnded",
  "onEndedCapture",
  "onLoadedData",
  "onLoadedDataCapture",
  "onLoadedMetadata",
  "onLoadedMetadataCapture",
  "onLoadStart",
  "onLoadStartCapture",
  "onPause",
  "onPauseCapture",
  "onPlay",
  "onPlayCapture",
  "onPlaying",
  "onPlayingCapture",
  "onProgress",
  "onProgressCapture",
  "onRateChange",
  "onRateChangeCapture",
  "onSeeked",
  "onSeekedCapture",
  "onSeeking",
  "onSeekingCapture",
  "onStalled",
  "onStalledCapture",
  "onSuspend",
  "onSuspendCapture",
  "onTimeUpdate",
  "onTimeUpdateCapture",
  "onVolumeChange",
  "onVolumeChangeCapture",
  "onWaiting",
  "onWaitingCapture",
  "onAuxClick",
  "onAuxClickCapture",
  "onClick",
  "onClickCapture",
  "onContextMenu",
  "onContextMenuCapture",
  "onDoubleClick",
  "onDoubleClickCapture",
  "onDrag",
  "onDragCapture",
  "onDragEnd",
  "onDragEndCapture",
  "onDragEnter",
  "onDragEnterCapture",
  "onDragExit",
  "onDragExitCapture",
  "onDragLeave",
  "onDragLeaveCapture",
  "onDragOver",
  "onDragOverCapture",
  "onDragStart",
  "onDragStartCapture",
  "onDrop",
  "onDropCapture",
  "onMouseDown",
  "onMouseDownCapture",
  "onMouseEnter",
  "onMouseLeave",
  "onMouseMove",
  "onMouseMoveCapture",
  "onMouseOut",
  "onMouseOutCapture",
  "onMouseOver",
  "onMouseOverCapture",
  "onMouseUp",
  "onMouseUpCapture",
  "onSelect",
  "onSelectCapture",
  "onTouchCancel",
  "onTouchCancelCapture",
  "onTouchEnd",
  "onTouchEndCapture",
  "onTouchMove",
  "onTouchMoveCapture",
  "onTouchStart",
  "onTouchStartCapture",
  "onPointerDown",
  "onPointerDownCapture",
  "onPointerMove",
  "onPointerMoveCapture",
  "onPointerUp",
  "onPointerUpCapture",
  "onPointerCancel",
  "onPointerCancelCapture",
  "onPointerEnter",
  "onPointerEnterCapture",
  "onPointerLeave",
  "onPointerLeaveCapture",
  "onPointerOver",
  "onPointerOverCapture",
  "onPointerOut",
  "onPointerOutCapture",
  "onGotPointerCapture",
  "onGotPointerCaptureCapture",
  "onLostPointerCapture",
  "onLostPointerCaptureCapture",
  "onScroll",
  "onScrollCapture",
  "onWheel",
  "onWheelCapture",
  "onAnimationStart",
  "onAnimationStartCapture",
  "onAnimationEnd",
  "onAnimationEndCapture",
  "onAnimationIteration",
  "onAnimationIterationCapture",
  "onTransitionEnd",
  "onTransitionEndCapture"
];
function ws(e) {
  return typeof e != "string" ? !1 : Q1.includes(e);
}
var J1 = /* @__PURE__ */ new Set([
  "aria-activedescendant",
  "aria-atomic",
  "aria-autocomplete",
  "aria-busy",
  "aria-checked",
  "aria-colcount",
  "aria-colindex",
  "aria-colspan",
  "aria-controls",
  "aria-current",
  "aria-describedby",
  "aria-details",
  "aria-disabled",
  "aria-errormessage",
  "aria-expanded",
  "aria-flowto",
  "aria-haspopup",
  "aria-hidden",
  "aria-invalid",
  "aria-keyshortcuts",
  "aria-label",
  "aria-labelledby",
  "aria-level",
  "aria-live",
  "aria-modal",
  "aria-multiline",
  "aria-multiselectable",
  "aria-orientation",
  "aria-owns",
  "aria-placeholder",
  "aria-posinset",
  "aria-pressed",
  "aria-readonly",
  "aria-relevant",
  "aria-required",
  "aria-roledescription",
  "aria-rowcount",
  "aria-rowindex",
  "aria-rowspan",
  "aria-selected",
  "aria-setsize",
  "aria-sort",
  "aria-valuemax",
  "aria-valuemin",
  "aria-valuenow",
  "aria-valuetext",
  "className",
  "color",
  "height",
  "id",
  "lang",
  "max",
  "media",
  "method",
  "min",
  "name",
  "style",
  "target",
  "width",
  "role",
  "tabIndex",
  "accentHeight",
  "accumulate",
  "additive",
  "alignmentBaseline",
  "allowReorder",
  "alphabetic",
  "amplitude",
  "arabicForm",
  "ascent",
  "attributeName",
  "attributeType",
  "autoReverse",
  "azimuth",
  "baseFrequency",
  "baselineShift",
  "baseProfile",
  "bbox",
  "begin",
  "bias",
  "by",
  "calcMode",
  "capHeight",
  "clip",
  "clipPath",
  "clipPathUnits",
  "clipRule",
  "colorInterpolation",
  "colorInterpolationFilters",
  "colorProfile",
  "colorRendering",
  "contentScriptType",
  "contentStyleType",
  "cursor",
  "cx",
  "cy",
  "d",
  "decelerate",
  "descent",
  "diffuseConstant",
  "direction",
  "display",
  "divisor",
  "dominantBaseline",
  "dur",
  "dx",
  "dy",
  "edgeMode",
  "elevation",
  "enableBackground",
  "end",
  "exponent",
  "externalResourcesRequired",
  "fill",
  "fillOpacity",
  "fillRule",
  "filter",
  "filterRes",
  "filterUnits",
  "floodColor",
  "floodOpacity",
  "focusable",
  "fontFamily",
  "fontSize",
  "fontSizeAdjust",
  "fontStretch",
  "fontStyle",
  "fontVariant",
  "fontWeight",
  "format",
  "from",
  "fx",
  "fy",
  "g1",
  "g2",
  "glyphName",
  "glyphOrientationHorizontal",
  "glyphOrientationVertical",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "hanging",
  "horizAdvX",
  "horizOriginX",
  "href",
  "ideographic",
  "imageRendering",
  "in2",
  "in",
  "intercept",
  "k1",
  "k2",
  "k3",
  "k4",
  "k",
  "kernelMatrix",
  "kernelUnitLength",
  "kerning",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "letterSpacing",
  "lightingColor",
  "limitingConeAngle",
  "local",
  "markerEnd",
  "markerHeight",
  "markerMid",
  "markerStart",
  "markerUnits",
  "markerWidth",
  "mask",
  "maskContentUnits",
  "maskUnits",
  "mathematical",
  "mode",
  "numOctaves",
  "offset",
  "opacity",
  "operator",
  "order",
  "orient",
  "orientation",
  "origin",
  "overflow",
  "overlinePosition",
  "overlineThickness",
  "paintOrder",
  "panose1",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointerEvents",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "r",
  "radius",
  "refX",
  "refY",
  "renderingIntent",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "restart",
  "result",
  "rotate",
  "rx",
  "ry",
  "seed",
  "shapeRendering",
  "slope",
  "spacing",
  "specularConstant",
  "specularExponent",
  "speed",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stemh",
  "stemv",
  "stitchTiles",
  "stopColor",
  "stopOpacity",
  "strikethroughPosition",
  "strikethroughThickness",
  "string",
  "stroke",
  "strokeDasharray",
  "strokeDashoffset",
  "strokeLinecap",
  "strokeLinejoin",
  "strokeMiterlimit",
  "strokeOpacity",
  "strokeWidth",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textAnchor",
  "textDecoration",
  "textLength",
  "textRendering",
  "to",
  "transform",
  "u1",
  "u2",
  "underlinePosition",
  "underlineThickness",
  "unicode",
  "unicodeBidi",
  "unicodeRange",
  "unitsPerEm",
  "vAlphabetic",
  "values",
  "vectorEffect",
  "version",
  "vertAdvY",
  "vertOriginX",
  "vertOriginY",
  "vHanging",
  "vIdeographic",
  "viewTarget",
  "visibility",
  "vMathematical",
  "widths",
  "wordSpacing",
  "writingMode",
  "x1",
  "x2",
  "x",
  "xChannelSelector",
  "xHeight",
  "xlinkActuate",
  "xlinkArcrole",
  "xlinkHref",
  "xlinkRole",
  "xlinkShow",
  "xlinkTitle",
  "xlinkType",
  "xmlBase",
  "xmlLang",
  "xmlns",
  "xmlnsXlink",
  "xmlSpace",
  "y1",
  "y2",
  "y",
  "yChannelSelector",
  "z",
  "zoomAndPan",
  "ref",
  "key",
  "angle"
]);
function Vp(e) {
  return typeof e != "string" ? !1 : J1.has(e);
}
function Yp(e) {
  return typeof e == "string" && e.startsWith("data-");
}
function me(e) {
  if (typeof e != "object" || e === null) return {};
  var t = {};
  for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && (Vp(r) || Yp(r)) && (t[r] = e[r]);
  return t;
}
function lr(e) {
  if (e == null) return null;
  if (/* @__PURE__ */ lt(e) && typeof e.props == "object" && e.props !== null) {
    var t = e.props;
    return me(t);
  }
  return typeof e == "object" && !Array.isArray(e) ? me(e) : null;
}
function Ee(e) {
  var t = {};
  for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && (Vp(r) || Yp(r) || ws(r)) && (t[r] = e[r]);
  return t;
}
function ew(e) {
  return e == null ? null : /* @__PURE__ */ lt(e) ? Ee(e.props) : typeof e == "object" && !Array.isArray(e) ? Ee(e) : null;
}
var tw = [
  "children",
  "width",
  "height",
  "viewBox",
  "className",
  "style",
  "title",
  "desc"
];
function gu() {
  return gu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, gu.apply(null, arguments);
}
function rw(e, t) {
  if (e == null) return {};
  var r, n, i = nw(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function nw(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var xs = /* @__PURE__ */ je((e, t) => {
  var { children: r, width: n, height: i, viewBox: a, className: o, style: l, title: u, desc: s } = e, c = rw(e, tw), f = a || {
    width: n,
    height: i,
    x: 0,
    y: 0
  }, d = ie("recharts-surface", o);
  return /* @__PURE__ */ y.createElement("svg", gu({}, Ee(c), {
    className: d,
    width: n,
    height: i,
    style: l,
    viewBox: "".concat(f.x, " ").concat(f.y, " ").concat(f.width, " ").concat(f.height),
    ref: t
  }), /* @__PURE__ */ y.createElement("title", null, u), /* @__PURE__ */ y.createElement("desc", null, s), r);
}), iw = Z1(), aw = ["children", "className"];
function bu() {
  return bu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, bu.apply(null, arguments);
}
function ow(e, t) {
  if (e == null) return {};
  var r, n, i = lw(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function lw(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var ve = /* @__PURE__ */ y.forwardRef((e, t) => {
  var { children: r, className: n } = e, i = ow(e, aw), a = ie("recharts-layer", n);
  return /* @__PURE__ */ y.createElement("g", bu({ className: a }, Ee(i), { ref: t }), r);
}), Gp = /* @__PURE__ */ at(null), uw = () => dt(Gp);
function ne(e) {
  return function() {
    return e;
  };
}
var Ef = Math.abs, He = Math.atan2, er = Math.cos, sw = Math.max, zl = Math.min, rt = Math.sin, qe = Math.sqrt;
var Sr = Math.PI, Na = Sr / 2, Pr = 2 * Sr;
function cw(e) {
  return e > 1 ? 0 : e < -1 ? Sr : Math.acos(e);
}
function kf(e) {
  return e >= 1 ? Na : e <= -1 ? -Na : Math.asin(e);
}
var wu = Math.PI, xu = 2 * wu, Rr = 1e-6, fw = xu - Rr;
function Xp(e) {
  this._ += e[0];
  for (let t = 1, r = e.length; t < r; ++t) this._ += arguments[t] + e[t];
}
function dw(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return Xp;
  const r = 10 ** t;
  return function(n) {
    this._ += n[0];
    for (let i = 1, a = n.length; i < a; ++i) this._ += Math.round(arguments[i] * r) / r + n[i];
  };
}
var _s = class {
  constructor(e) {
    this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Xp : dw(e);
  }
  moveTo(e, t) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}`;
  }
  closePath() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
  }
  lineTo(e, t) {
    this._append`L${this._x1 = +e},${this._y1 = +t}`;
  }
  quadraticCurveTo(e, t, r, n) {
    this._append`Q${+e},${+t},${this._x1 = +r},${this._y1 = +n}`;
  }
  bezierCurveTo(e, t, r, n, i, a) {
    this._append`C${+e},${+t},${+r},${+n},${this._x1 = +i},${this._y1 = +a}`;
  }
  arcTo(e, t, r, n, i) {
    if (e = +e, t = +t, r = +r, n = +n, i = +i, i < 0) throw new Error(`negative radius: ${i}`);
    let a = this._x1, o = this._y1, l = r - e, u = n - t, s = a - e, c = o - t, f = s * s + c * c;
    if (this._x1 === null) this._append`M${this._x1 = e},${this._y1 = t}`;
    else if (f > Rr) if (!(Math.abs(c * l - u * s) > Rr) || !i) this._append`L${this._x1 = e},${this._y1 = t}`;
    else {
      let d = r - a, v = n - o, h = l * l + u * u, m = d * d + v * v, g = Math.sqrt(h), p = Math.sqrt(f), x = i * Math.tan((wu - Math.acos((h + f - m) / (2 * g * p))) / 2), _ = x / p, P = x / g;
      Math.abs(_ - 1) > Rr && this._append`L${e + _ * s},${t + _ * c}`, this._append`A${i},${i},0,0,${+(c * d > s * v)},${this._x1 = e + P * l},${this._y1 = t + P * u}`;
    }
  }
  arc(e, t, r, n, i, a) {
    if (e = +e, t = +t, r = +r, a = !!a, r < 0) throw new Error(`negative radius: ${r}`);
    let o = r * Math.cos(n), l = r * Math.sin(n), u = e + o, s = t + l, c = 1 ^ a, f = a ? n - i : i - n;
    this._x1 === null ? this._append`M${u},${s}` : (Math.abs(this._x1 - u) > Rr || Math.abs(this._y1 - s) > Rr) && this._append`L${u},${s}`, r && (f < 0 && (f = f % xu + xu), f > fw ? this._append`A${r},${r},0,1,${c},${e - o},${t - l}A${r},${r},0,1,${c},${this._x1 = u},${this._y1 = s}` : f > Rr && this._append`A${r},${r},0,${+(f >= wu)},${c},${this._x1 = e + r * Math.cos(i)},${this._y1 = t + r * Math.sin(i)}`);
  }
  rect(e, t, r, n) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}h${r = +r}v${+n}h${-r}Z`;
  }
  toString() {
    return this._;
  }
};
function vw() {
  return new _s();
}
vw.prototype = _s.prototype;
function Bo(e) {
  let t = 3;
  return e.digits = function(r) {
    if (!arguments.length) return t;
    if (r == null) t = null;
    else {
      const n = Math.floor(r);
      if (!(n >= 0)) throw new RangeError(`invalid digits: ${r}`);
      t = n;
    }
    return e;
  }, () => new _s(t);
}
function hw(e) {
  return e.innerRadius;
}
function pw(e) {
  return e.outerRadius;
}
function mw(e) {
  return e.startAngle;
}
function yw(e) {
  return e.endAngle;
}
function gw(e) {
  return e && e.padAngle;
}
function bw(e, t, r, n, i, a, o, l) {
  var u = r - e, s = n - t, c = o - i, f = l - a, d = f * u - c * s;
  if (!(d * d < 1e-12))
    return d = (c * (t - a) - f * (e - i)) / d, [e + d * u, t + d * s];
}
function sa(e, t, r, n, i, a, o) {
  var l = e - r, u = t - n, s = (o ? a : -a) / qe(l * l + u * u), c = s * u, f = -s * l, d = e + c, v = t + f, h = r + c, m = n + f, g = (d + h) / 2, p = (v + m) / 2, x = h - d, _ = m - v, P = x * x + _ * _, A = i - a, O = d * m - h * v, j = (_ < 0 ? -1 : 1) * qe(sw(0, A * A * P - O * O)), T = (O * _ - x * j) / P, M = (-O * x - _ * j) / P, F = (O * _ + x * j) / P, D = (-O * x + _ * j) / P, L = T - g, $ = M - p, W = F - g, N = D - p;
  return L * L + $ * $ > W * W + N * N && (T = F, M = D), {
    cx: T,
    cy: M,
    x01: -c,
    y01: -f,
    x11: T * (i / A - 1),
    y11: M * (i / A - 1)
  };
}
function K4() {
  var e = hw, t = pw, r = ne(0), n = null, i = mw, a = yw, o = gw, l = null, u = Bo(s);
  function s() {
    var c, f, d = +e.apply(this, arguments), v = +t.apply(this, arguments), h = i.apply(this, arguments) - Na, m = a.apply(this, arguments) - Na, g = Ef(m - h), p = m > h;
    if (l || (l = c = u()), v < d && (f = v, v = d, d = f), !(v > 1e-12)) l.moveTo(0, 0);
    else if (g > Pr - 1e-12)
      l.moveTo(v * er(h), v * rt(h)), l.arc(0, 0, v, h, m, !p), d > 1e-12 && (l.moveTo(d * er(m), d * rt(m)), l.arc(0, 0, d, m, h, p));
    else {
      var x = h, _ = m, P = h, A = m, O = g, j = g, T = o.apply(this, arguments) / 2, M = T > 1e-12 && (n ? +n.apply(this, arguments) : qe(d * d + v * v)), F = zl(Ef(v - d) / 2, +r.apply(this, arguments)), D = F, L = F, $, W;
      if (M > 1e-12) {
        var N = kf(M / d * rt(T)), U = kf(M / v * rt(T));
        (O -= N * 2) > 1e-12 ? (N *= p ? 1 : -1, P += N, A -= N) : (O = 0, P = A = (h + m) / 2), (j -= U * 2) > 1e-12 ? (U *= p ? 1 : -1, x += U, _ -= U) : (j = 0, x = _ = (h + m) / 2);
      }
      var K = v * er(x), b = v * rt(x), w = d * er(A), E = d * rt(A);
      if (F > 1e-12) {
        var S = v * er(_), I = v * rt(_), k = d * er(P), R = d * rt(P), z;
        if (g < Sr) if (z = bw(K, b, k, R, S, I, w, E)) {
          var q = K - z[0], X = b - z[1], Y = S - z[0], B = I - z[1], V = 1 / rt(cw((q * Y + X * B) / (qe(q * q + X * X) * qe(Y * Y + B * B))) / 2), Q = qe(z[0] * z[0] + z[1] * z[1]);
          D = zl(F, (d - Q) / (V - 1)), L = zl(F, (v - Q) / (V + 1));
        } else D = L = 0;
      }
      j > 1e-12 ? L > 1e-12 ? ($ = sa(k, R, K, b, v, L, p), W = sa(S, I, w, E, v, L, p), l.moveTo($.cx + $.x01, $.cy + $.y01), L < F ? l.arc($.cx, $.cy, L, He($.y01, $.x01), He(W.y01, W.x01), !p) : (l.arc($.cx, $.cy, L, He($.y01, $.x01), He($.y11, $.x11), !p), l.arc(0, 0, v, He($.cy + $.y11, $.cx + $.x11), He(W.cy + W.y11, W.cx + W.x11), !p), l.arc(W.cx, W.cy, L, He(W.y11, W.x11), He(W.y01, W.x01), !p))) : (l.moveTo(K, b), l.arc(0, 0, v, x, _, !p)) : l.moveTo(K, b), !(d > 1e-12) || !(O > 1e-12) ? l.lineTo(w, E) : D > 1e-12 ? ($ = sa(w, E, S, I, d, -D, p), W = sa(K, b, k, R, d, -D, p), l.lineTo($.cx + $.x01, $.cy + $.y01), D < F ? l.arc($.cx, $.cy, D, He($.y01, $.x01), He(W.y01, W.x01), !p) : (l.arc($.cx, $.cy, D, He($.y01, $.x01), He($.y11, $.x11), !p), l.arc(0, 0, d, He($.cy + $.y11, $.cx + $.x11), He(W.cy + W.y11, W.cx + W.x11), p), l.arc(W.cx, W.cy, D, He(W.y11, W.x11), He(W.y01, W.x01), !p))) : l.arc(0, 0, d, A, P, p);
    }
    if (l.closePath(), c) return l = null, c + "" || null;
  }
  return s.centroid = function() {
    var c = (+e.apply(this, arguments) + +t.apply(this, arguments)) / 2, f = (+i.apply(this, arguments) + +a.apply(this, arguments)) / 2 - Sr / 2;
    return [er(f) * c, rt(f) * c];
  }, s.innerRadius = function(c) {
    return arguments.length ? (e = typeof c == "function" ? c : ne(+c), s) : e;
  }, s.outerRadius = function(c) {
    return arguments.length ? (t = typeof c == "function" ? c : ne(+c), s) : t;
  }, s.cornerRadius = function(c) {
    return arguments.length ? (r = typeof c == "function" ? c : ne(+c), s) : r;
  }, s.padRadius = function(c) {
    return arguments.length ? (n = c == null ? null : typeof c == "function" ? c : ne(+c), s) : n;
  }, s.startAngle = function(c) {
    return arguments.length ? (i = typeof c == "function" ? c : ne(+c), s) : i;
  }, s.endAngle = function(c) {
    return arguments.length ? (a = typeof c == "function" ? c : ne(+c), s) : a;
  }, s.padAngle = function(c) {
    return arguments.length ? (o = typeof c == "function" ? c : ne(+c), s) : o;
  }, s.context = function(c) {
    return arguments.length ? (l = c ?? null, s) : l;
  }, s;
}
var W4 = Array.prototype.slice;
function zo(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function Zp(e) {
  this._context = e;
}
Zp.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
      default:
        this._context.lineTo(e, t);
        break;
    }
  }
};
function Fo(e) {
  return new Zp(e);
}
function Qp(e) {
  return e[0];
}
function Jp(e) {
  return e[1];
}
function em(e, t) {
  var r = ne(!0), n = null, i = Fo, a = null, o = Bo(l);
  e = typeof e == "function" ? e : e === void 0 ? Qp : ne(e), t = typeof t == "function" ? t : t === void 0 ? Jp : ne(t);
  function l(u) {
    var s, c = (u = zo(u)).length, f, d = !1, v;
    for (n == null && (a = i(v = o())), s = 0; s <= c; ++s)
      !(s < c && r(f = u[s], s, u)) === d && ((d = !d) ? a.lineStart() : a.lineEnd()), d && a.point(+e(f, s, u), +t(f, s, u));
    if (v) return a = null, v + "" || null;
  }
  return l.x = function(u) {
    return arguments.length ? (e = typeof u == "function" ? u : ne(+u), l) : e;
  }, l.y = function(u) {
    return arguments.length ? (t = typeof u == "function" ? u : ne(+u), l) : t;
  }, l.defined = function(u) {
    return arguments.length ? (r = typeof u == "function" ? u : ne(!!u), l) : r;
  }, l.curve = function(u) {
    return arguments.length ? (i = u, n != null && (a = i(n)), l) : i;
  }, l.context = function(u) {
    return arguments.length ? (u == null ? n = a = null : a = i(n = u), l) : n;
  }, l;
}
function ca(e, t, r) {
  var n = null, i = ne(!0), a = null, o = Fo, l = null, u = Bo(s);
  e = typeof e == "function" ? e : e === void 0 ? Qp : ne(+e), t = typeof t == "function" ? t : ne(t === void 0 ? 0 : +t), r = typeof r == "function" ? r : r === void 0 ? Jp : ne(+r);
  function s(f) {
    var d, v, h, m = (f = zo(f)).length, g, p = !1, x, _ = new Array(m), P = new Array(m);
    for (a == null && (l = o(x = u())), d = 0; d <= m; ++d) {
      if (!(d < m && i(g = f[d], d, f)) === p) if (p = !p)
        v = d, l.areaStart(), l.lineStart();
      else {
        for (l.lineEnd(), l.lineStart(), h = d - 1; h >= v; --h) l.point(_[h], P[h]);
        l.lineEnd(), l.areaEnd();
      }
      p && (_[d] = +e(g, d, f), P[d] = +t(g, d, f), l.point(n ? +n(g, d, f) : _[d], r ? +r(g, d, f) : P[d]));
    }
    if (x) return l = null, x + "" || null;
  }
  function c() {
    return em().defined(i).curve(o).context(a);
  }
  return s.x = function(f) {
    return arguments.length ? (e = typeof f == "function" ? f : ne(+f), n = null, s) : e;
  }, s.x0 = function(f) {
    return arguments.length ? (e = typeof f == "function" ? f : ne(+f), s) : e;
  }, s.x1 = function(f) {
    return arguments.length ? (n = f == null ? null : typeof f == "function" ? f : ne(+f), s) : n;
  }, s.y = function(f) {
    return arguments.length ? (t = typeof f == "function" ? f : ne(+f), r = null, s) : t;
  }, s.y0 = function(f) {
    return arguments.length ? (t = typeof f == "function" ? f : ne(+f), s) : t;
  }, s.y1 = function(f) {
    return arguments.length ? (r = f == null ? null : typeof f == "function" ? f : ne(+f), s) : r;
  }, s.lineX0 = s.lineY0 = function() {
    return c().x(e).y(t);
  }, s.lineY1 = function() {
    return c().x(e).y(r);
  }, s.lineX1 = function() {
    return c().x(n).y(t);
  }, s.defined = function(f) {
    return arguments.length ? (i = typeof f == "function" ? f : ne(!!f), s) : i;
  }, s.curve = function(f) {
    return arguments.length ? (o = f, a != null && (l = o(a)), s) : o;
  }, s.context = function(f) {
    return arguments.length ? (f == null ? a = l = null : l = o(a = f), s) : a;
  }, s;
}
function ww(e, t) {
  return t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function xw(e) {
  return e;
}
function U4() {
  var e = xw, t = ww, r = null, n = ne(0), i = ne(Pr), a = ne(0);
  function o(l) {
    var u, s = (l = zo(l)).length, c, f, d = 0, v = new Array(s), h = new Array(s), m = +n.apply(this, arguments), g = Math.min(Pr, Math.max(-Pr, i.apply(this, arguments) - m)), p, x = Math.min(Math.abs(g) / s, a.apply(this, arguments)), _ = x * (g < 0 ? -1 : 1), P;
    for (u = 0; u < s; ++u) (P = h[v[u] = u] = +e(l[u], u, l)) > 0 && (d += P);
    for (t != null ? v.sort(function(A, O) {
      return t(h[A], h[O]);
    }) : r != null && v.sort(function(A, O) {
      return r(l[A], l[O]);
    }), u = 0, f = d ? (g - s * _) / d : 0; u < s; ++u, m = p) c = v[u], P = h[c], p = m + (P > 0 ? P * f : 0) + _, h[c] = {
      data: l[c],
      index: u,
      value: P,
      startAngle: m,
      endAngle: p,
      padAngle: x
    };
    return h;
  }
  return o.value = function(l) {
    return arguments.length ? (e = typeof l == "function" ? l : ne(+l), o) : e;
  }, o.sortValues = function(l) {
    return arguments.length ? (t = l, r = null, o) : t;
  }, o.sort = function(l) {
    return arguments.length ? (r = l, t = null, o) : r;
  }, o.startAngle = function(l) {
    return arguments.length ? (n = typeof l == "function" ? l : ne(+l), o) : n;
  }, o.endAngle = function(l) {
    return arguments.length ? (i = typeof l == "function" ? l : ne(+l), o) : i;
  }, o.padAngle = function(l) {
    return arguments.length ? (a = typeof l == "function" ? l : ne(+l), o) : a;
  }, o;
}
var tm = class {
  constructor(e, t) {
    this._context = e, this._x = t;
  }
  areaStart() {
    this._line = 0;
  }
  areaEnd() {
    this._line = NaN;
  }
  lineStart() {
    this._point = 0;
  }
  lineEnd() {
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  }
  point(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
      default:
        this._x ? this._context.bezierCurveTo(this._x0 = (this._x0 + e) / 2, this._y0, this._x0, t, e, t) : this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + t) / 2, e, this._y0, e, t);
        break;
    }
    this._x0 = e, this._y0 = t;
  }
};
function _w(e) {
  return new tm(e, !0);
}
function Pw(e) {
  return new tm(e, !1);
}
var Ps = { draw(e, t) {
  const r = qe(t / Sr);
  e.moveTo(r, 0), e.arc(0, 0, r, 0, Pr);
} }, Ow = { draw(e, t) {
  const r = qe(t / 5) / 2;
  e.moveTo(-3 * r, -r), e.lineTo(-r, -r), e.lineTo(-r, -3 * r), e.lineTo(r, -3 * r), e.lineTo(r, -r), e.lineTo(3 * r, -r), e.lineTo(3 * r, r), e.lineTo(r, r), e.lineTo(r, 3 * r), e.lineTo(-r, 3 * r), e.lineTo(-r, r), e.lineTo(-3 * r, r), e.closePath();
} }, rm = qe(1 / 3), Aw = rm * 2, Sw = { draw(e, t) {
  const r = qe(t / Aw), n = r * rm;
  e.moveTo(0, -r), e.lineTo(n, 0), e.lineTo(0, r), e.lineTo(-n, 0), e.closePath();
} }, Ew = { draw(e, t) {
  const r = qe(t), n = -r / 2;
  e.rect(n, n, r, r);
} }, kw = 0.8908130915292852, nm = rt(Sr / 10) / rt(7 * Sr / 10), jw = rt(Pr / 10) * nm, Iw = -er(Pr / 10) * nm, Cw = { draw(e, t) {
  const r = qe(t * kw), n = jw * r, i = Iw * r;
  e.moveTo(0, -r), e.lineTo(n, i);
  for (let a = 1; a < 5; ++a) {
    const o = Pr * a / 5, l = er(o), u = rt(o);
    e.lineTo(u * r, -l * r), e.lineTo(l * n - u * i, u * n + l * i);
  }
  e.closePath();
} }, Fl = qe(3), Tw = { draw(e, t) {
  const r = -qe(t / (Fl * 3));
  e.moveTo(0, r * 2), e.lineTo(-Fl * r, -r), e.lineTo(Fl * r, -r), e.closePath();
} }, vt = -0.5, ht = qe(3) / 2, _u = 1 / qe(12), Mw = (_u / 2 + 1) * 3, Dw = { draw(e, t) {
  const r = qe(t / Mw), n = r / 2, i = r * _u, a = n, o = r * _u + r, l = -a, u = o;
  e.moveTo(n, i), e.lineTo(a, o), e.lineTo(l, u), e.lineTo(vt * n - ht * i, ht * n + vt * i), e.lineTo(vt * a - ht * o, ht * a + vt * o), e.lineTo(vt * l - ht * u, ht * l + vt * u), e.lineTo(vt * n + ht * i, vt * i - ht * n), e.lineTo(vt * a + ht * o, vt * o - ht * a), e.lineTo(vt * l + ht * u, vt * u - ht * l), e.closePath();
} };
function Nw(e, t) {
  let r = null, n = Bo(i);
  e = typeof e == "function" ? e : ne(e || Ps), t = typeof t == "function" ? t : ne(t === void 0 ? 64 : +t);
  function i() {
    let a;
    if (r || (r = a = n()), e.apply(this, arguments).draw(r, +t.apply(this, arguments)), a) return r = null, a + "" || null;
  }
  return i.type = function(a) {
    return arguments.length ? (e = typeof a == "function" ? a : ne(a), i) : e;
  }, i.size = function(a) {
    return arguments.length ? (t = typeof a == "function" ? a : ne(+a), i) : t;
  }, i.context = function(a) {
    return arguments.length ? (r = a ?? null, i) : r;
  }, i;
}
function Er() {
}
function $a(e, t, r) {
  e._context.bezierCurveTo((2 * e._x0 + e._x1) / 3, (2 * e._y0 + e._y1) / 3, (e._x0 + 2 * e._x1) / 3, (e._y0 + 2 * e._y1) / 3, (e._x0 + 4 * e._x1 + t) / 6, (e._y0 + 4 * e._y1 + r) / 6);
}
function Ko(e) {
  this._context = e;
}
Ko.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 3:
        $a(this, this._x1, this._y1);
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
      default:
        $a(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function $w(e) {
  return new Ko(e);
}
function im(e) {
  this._context = e;
}
im.prototype = {
  areaStart: Er,
  areaEnd: Er,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1:
        this._context.moveTo(this._x2, this._y2), this._context.closePath();
        break;
      case 2:
        this._context.moveTo((this._x2 + 2 * this._x3) / 3, (this._y2 + 2 * this._y3) / 3), this._context.lineTo((this._x3 + 2 * this._x2) / 3, (this._y3 + 2 * this._y2) / 3), this._context.closePath();
        break;
      case 3:
        this.point(this._x2, this._y2), this.point(this._x3, this._y3), this.point(this._x4, this._y4);
        break;
    }
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._x2 = e, this._y2 = t;
        break;
      case 1:
        this._point = 2, this._x3 = e, this._y3 = t;
        break;
      case 2:
        this._point = 3, this._x4 = e, this._y4 = t, this._context.moveTo((this._x0 + 4 * this._x1 + e) / 6, (this._y0 + 4 * this._y1 + t) / 6);
        break;
      default:
        $a(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function Lw(e) {
  return new im(e);
}
function am(e) {
  this._context = e;
}
am.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
        var r = (this._x0 + 4 * this._x1 + e) / 6, n = (this._y0 + 4 * this._y1 + t) / 6;
        this._line ? this._context.lineTo(r, n) : this._context.moveTo(r, n);
        break;
      case 3:
        this._point = 4;
      default:
        $a(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function Rw(e) {
  return new am(e);
}
function om(e, t) {
  this._basis = new Ko(e), this._beta = t;
}
om.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var e = this._x, t = this._y, r = e.length - 1;
    if (r > 0)
      for (var n = e[0], i = t[0], a = e[r] - n, o = t[r] - i, l = -1, u; ++l <= r; )
        u = l / r, this._basis.point(this._beta * e[l] + (1 - this._beta) * (n + u * a), this._beta * t[l] + (1 - this._beta) * (i + u * o));
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
var q4 = (function e(t) {
  function r(n) {
    return t === 1 ? new Ko(n) : new om(n, t);
  }
  return r.beta = function(n) {
    return e(+n);
  }, r;
})(0.85);
function La(e, t, r) {
  e._context.bezierCurveTo(e._x1 + e._k * (e._x2 - e._x0), e._y1 + e._k * (e._y2 - e._y0), e._x2 + e._k * (e._x1 - t), e._y2 + e._k * (e._y1 - r), e._x2, e._y2);
}
function Os(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Os.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        La(this, this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2, this._x1 = e, this._y1 = t;
        break;
      case 2:
        this._point = 3;
      default:
        La(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var H4 = (function e(t) {
  function r(n) {
    return new Os(n, t);
  }
  return r.tension = function(n) {
    return e(+n);
  }, r;
})(0);
function As(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
As.prototype = {
  areaStart: Er,
  areaEnd: Er,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1:
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      case 2:
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      case 3:
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
    }
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        La(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var V4 = (function e(t) {
  function r(n) {
    return new As(n, t);
  }
  return r.tension = function(n) {
    return e(+n);
  }, r;
})(0);
function Ss(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Ss.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      default:
        La(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var Y4 = (function e(t) {
  function r(n) {
    return new Ss(n, t);
  }
  return r.tension = function(n) {
    return e(+n);
  }, r;
})(0);
function Es(e, t, r) {
  var n = e._x1, i = e._y1, a = e._x2, o = e._y2;
  if (e._l01_a > 1e-12) {
    var l = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, u = 3 * e._l01_a * (e._l01_a + e._l12_a);
    n = (n * l - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / u, i = (i * l - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / u;
  }
  if (e._l23_a > 1e-12) {
    var s = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, c = 3 * e._l23_a * (e._l23_a + e._l12_a);
    a = (a * s + e._x1 * e._l23_2a - t * e._l12_2a) / c, o = (o * s + e._y1 * e._l23_2a - r * e._l12_2a) / c;
  }
  e._context.bezierCurveTo(n, i, a, o, e._x2, e._y2);
}
function lm(e, t) {
  this._context = e, this._alpha = t;
}
lm.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        this.point(this._x2, this._y2);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var r = this._x2 - e, n = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(r * r + n * n, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
      default:
        Es(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var G4 = (function e(t) {
  function r(n) {
    return t ? new lm(n, t) : new Os(n, 0);
  }
  return r.alpha = function(n) {
    return e(+n);
  }, r;
})(0.5);
function um(e, t) {
  this._context = e, this._alpha = t;
}
um.prototype = {
  areaStart: Er,
  areaEnd: Er,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1:
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      case 2:
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      case 3:
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
    }
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var r = this._x2 - e, n = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(r * r + n * n, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        Es(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var X4 = (function e(t) {
  function r(n) {
    return t ? new um(n, t) : new As(n, 0);
  }
  return r.alpha = function(n) {
    return e(+n);
  }, r;
})(0.5);
function sm(e, t) {
  this._context = e, this._alpha = t;
}
sm.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var r = this._x2 - e, n = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(r * r + n * n, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      default:
        Es(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var Z4 = (function e(t) {
  function r(n) {
    return t ? new sm(n, t) : new Ss(n, 0);
  }
  return r.alpha = function(n) {
    return e(+n);
  }, r;
})(0.5);
function cm(e) {
  this._context = e;
}
cm.prototype = {
  areaStart: Er,
  areaEnd: Er,
  lineStart: function() {
    this._point = 0;
  },
  lineEnd: function() {
    this._point && this._context.closePath();
  },
  point: function(e, t) {
    e = +e, t = +t, this._point ? this._context.lineTo(e, t) : (this._point = 1, this._context.moveTo(e, t));
  }
};
function Bw(e) {
  return new cm(e);
}
function jf(e) {
  return e < 0 ? -1 : 1;
}
function If(e, t, r) {
  var n = e._x1 - e._x0, i = t - e._x1, a = (e._y1 - e._y0) / (n || i < 0 && -0), o = (r - e._y1) / (i || n < 0 && -0), l = (a * i + o * n) / (n + i);
  return (jf(a) + jf(o)) * Math.min(Math.abs(a), Math.abs(o), 0.5 * Math.abs(l)) || 0;
}
function Cf(e, t) {
  var r = e._x1 - e._x0;
  return r ? (3 * (e._y1 - e._y0) / r - t) / 2 : t;
}
function Kl(e, t, r) {
  var n = e._x0, i = e._y0, a = e._x1, o = e._y1, l = (a - n) / 3;
  e._context.bezierCurveTo(n + l, i + l * t, a - l, o - l * r, a, o);
}
function Ra(e) {
  this._context = e;
}
Ra.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
      case 3:
        Kl(this, this._t0, Cf(this, this._t0));
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    var r = NaN;
    if (e = +e, t = +t, !(e === this._x1 && t === this._y1)) {
      switch (this._point) {
        case 0:
          this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          this._point = 3, Kl(this, Cf(this, r = If(this, e, t)), r);
          break;
        default:
          Kl(this, this._t0, r = If(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = r;
    }
  }
};
function fm(e) {
  this._context = new dm(e);
}
(fm.prototype = Object.create(Ra.prototype)).point = function(e, t) {
  Ra.prototype.point.call(this, t, e);
};
function dm(e) {
  this._context = e;
}
dm.prototype = {
  moveTo: function(e, t) {
    this._context.moveTo(t, e);
  },
  closePath: function() {
    this._context.closePath();
  },
  lineTo: function(e, t) {
    this._context.lineTo(t, e);
  },
  bezierCurveTo: function(e, t, r, n, i, a) {
    this._context.bezierCurveTo(t, e, n, r, a, i);
  }
};
function zw(e) {
  return new Ra(e);
}
function Fw(e) {
  return new fm(e);
}
function vm(e) {
  this._context = e;
}
vm.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x = [], this._y = [];
  },
  lineEnd: function() {
    var e = this._x, t = this._y, r = e.length;
    if (r)
      if (this._line ? this._context.lineTo(e[0], t[0]) : this._context.moveTo(e[0], t[0]), r === 2) this._context.lineTo(e[1], t[1]);
      else
        for (var n = Tf(e), i = Tf(t), a = 0, o = 1; o < r; ++a, ++o) this._context.bezierCurveTo(n[0][a], i[0][a], n[1][a], i[1][a], e[o], t[o]);
    (this._line || this._line !== 0 && r === 1) && this._context.closePath(), this._line = 1 - this._line, this._x = this._y = null;
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
function Tf(e) {
  var t, r = e.length - 1, n, i = new Array(r), a = new Array(r), o = new Array(r);
  for (i[0] = 0, a[0] = 2, o[0] = e[0] + 2 * e[1], t = 1; t < r - 1; ++t) i[t] = 1, a[t] = 4, o[t] = 4 * e[t] + 2 * e[t + 1];
  for (i[r - 1] = 2, a[r - 1] = 7, o[r - 1] = 8 * e[r - 1] + e[r], t = 1; t < r; ++t) n = i[t] / a[t - 1], a[t] -= n, o[t] -= n * o[t - 1];
  for (i[r - 1] = o[r - 1] / a[r - 1], t = r - 2; t >= 0; --t) i[t] = (o[t] - i[t + 1]) / a[t];
  for (a[r - 1] = (e[r] + i[r - 1]) / 2, t = 0; t < r - 1; ++t) a[t] = 2 * e[t + 1] - i[t + 1];
  return [i, a];
}
function Kw(e) {
  return new vm(e);
}
function Wo(e, t) {
  this._context = e, this._t = t;
}
Wo.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x = this._y = NaN, this._point = 0;
  },
  lineEnd: function() {
    0 < this._t && this._t < 1 && this._point === 2 && this._context.lineTo(this._x, this._y), (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line >= 0 && (this._t = 1 - this._t, this._line = 1 - this._line);
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
      default:
        if (this._t <= 0)
          this._context.lineTo(this._x, t), this._context.lineTo(e, t);
        else {
          var r = this._x * (1 - this._t) + e * this._t;
          this._context.lineTo(r, this._y), this._context.lineTo(r, t);
        }
        break;
    }
    this._x = e, this._y = t;
  }
};
function Ww(e) {
  return new Wo(e, 0.5);
}
function Uw(e) {
  return new Wo(e, 0);
}
function qw(e) {
  return new Wo(e, 1);
}
function Yr(e, t) {
  if ((o = e.length) > 1)
    for (var r = 1, n, i, a = e[t[0]], o, l = a.length; r < o; ++r)
      for (i = a, a = e[t[r]], n = 0; n < l; ++n) a[n][1] += a[n][0] = isNaN(i[n][1]) ? i[n][0] : i[n][1];
}
function Pu(e) {
  for (var t = e.length, r = new Array(t); --t >= 0; ) r[t] = t;
  return r;
}
function Hw(e, t) {
  return e[t];
}
function Vw(e) {
  const t = [];
  return t.key = e, t;
}
function Yw() {
  var e = ne([]), t = Pu, r = Yr, n = Hw;
  function i(a) {
    var o = Array.from(e.apply(this, arguments), Vw), l, u = o.length, s = -1, c;
    for (const f of a) for (l = 0, ++s; l < u; ++l) (o[l][s] = [0, +n(f, o[l].key, s, a)]).data = f;
    for (l = 0, c = zo(t(o)); l < u; ++l) o[c[l]].index = l;
    return r(o, c), o;
  }
  return i.keys = function(a) {
    return arguments.length ? (e = typeof a == "function" ? a : ne(Array.from(a)), i) : e;
  }, i.value = function(a) {
    return arguments.length ? (n = typeof a == "function" ? a : ne(+a), i) : n;
  }, i.order = function(a) {
    return arguments.length ? (t = a == null ? Pu : typeof a == "function" ? a : ne(Array.from(a)), i) : t;
  }, i.offset = function(a) {
    return arguments.length ? (r = a ?? Yr, i) : r;
  }, i;
}
function Gw(e, t) {
  if ((n = e.length) > 0) {
    for (var r, n, i = 0, a = e[0].length, o; i < a; ++i) {
      for (o = r = 0; r < n; ++r) o += e[r][i][1] || 0;
      if (o) for (r = 0; r < n; ++r) e[r][i][1] /= o;
    }
    Yr(e, t);
  }
}
function Xw(e, t) {
  if ((i = e.length) > 0) {
    for (var r = 0, n = e[t[0]], i, a = n.length; r < a; ++r) {
      for (var o = 0, l = 0; o < i; ++o) l += e[o][r][1] || 0;
      n[r][1] += n[r][0] = -l / 2;
    }
    Yr(e, t);
  }
}
function Zw(e, t) {
  if (!(!((o = e.length) > 0) || !((a = (i = e[t[0]]).length) > 0))) {
    for (var r = 0, n = 1, i, a, o; n < a; ++n) {
      for (var l = 0, u = 0, s = 0; l < o; ++l) {
        for (var c = e[t[l]], f = c[n][1] || 0, d = (f - (c[n - 1][1] || 0)) / 2, v = 0; v < l; ++v) {
          var h = e[t[v]], m = h[n][1] || 0, g = h[n - 1][1] || 0;
          d += m - g;
        }
        u += f, s += d * f;
      }
      i[n - 1][1] += i[n - 1][0] = r, u && (r -= s / u);
    }
    i[n - 1][1] += i[n - 1][0] = r, Yr(e, t);
  }
}
var Qw = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r === "__proto__";
  }
  e.isUnsafeProperty = t;
})), hm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    switch (typeof r) {
      case "number":
      case "symbol":
        return !1;
      case "string":
        return r.includes(".") || r.includes("[") || r.includes("]");
    }
  }
  e.isDeepKey = t;
})), ks = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return typeof r == "string" || typeof r == "symbol" ? r : Object.is(r?.valueOf?.(), -0) ? "-0" : String(r);
  }
  e.toKey = t;
})), Jw = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    if (r == null) return "";
    if (typeof r == "string") return r;
    if (Array.isArray(r)) return r.map(t).join(",");
    const n = String(r);
    return n === "0" && Object.is(Number(r), -0) ? "-0" : n;
  }
  e.toString = t;
})), js = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Jw(), r = ks();
  function n(i) {
    if (Array.isArray(i)) return i.map(r.toKey);
    if (typeof i == "symbol") return [i];
    i = t.toString(i);
    const a = [], o = i.length;
    if (o === 0) return a;
    let l = 0, u = "", s = "", c = !1;
    for (i.charCodeAt(0) === 46 && (a.push(""), l++); l < o; ) {
      const f = i[l];
      s ? f === "\\" && l + 1 < o ? (l++, u += i[l]) : f === s ? s = "" : u += f : c ? f === '"' || f === "'" ? s = f : f === "]" ? (c = !1, a.push(u), u = "") : u += f : f === "[" ? (c = !0, u && (a.push(u), u = "")) : f === "." ? u && (a.push(u), u = "") : u += f, l++;
    }
    return u && a.push(u), a;
  }
  e.toPath = n;
})), Is = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Qw(), r = hm(), n = ks(), i = js();
  function a(l, u, s) {
    if (l == null) return s;
    switch (typeof u) {
      case "string": {
        if (t.isUnsafeProperty(u)) return s;
        const c = l[u];
        return c === void 0 ? r.isDeepKey(u) ? a(l, i.toPath(u), s) : s : c;
      }
      case "number":
      case "symbol": {
        typeof u == "number" && (u = n.toKey(u));
        const c = l[u];
        return c === void 0 ? s : c;
      }
      default: {
        if (Array.isArray(u)) return o(l, u, s);
        if (Object.is(u?.valueOf(), -0) ? u = "-0" : u = String(u), t.isUnsafeProperty(u)) return s;
        const c = l[u];
        return c === void 0 ? s : c;
      }
    }
  }
  function o(l, u, s) {
    if (u.length === 0) return s;
    let c = l;
    for (let f = 0; f < u.length; f++) {
      if (c == null || t.isUnsafeProperty(u[f])) return s;
      c = c[u[f]];
    }
    return c === void 0 ? s : c;
  }
  e.get = a;
})), ex = /* @__PURE__ */ J(((e, t) => {
  t.exports = Is().get;
})), Gr = /* @__PURE__ */ Mt(ex()), tx = 4;
function _r(e) {
  var t = 10 ** (arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : tx), r = Math.round(e * t) / t;
  return Object.is(r, -0) ? 0 : r;
}
function Oe(e) {
  for (var t = arguments.length, r = new Array(t > 1 ? t - 1 : 0), n = 1; n < t; n++) r[n - 1] = arguments[n];
  return e.reduce((i, a, o) => {
    var l = r[o - 1];
    return typeof l == "string" ? i + l + a : l !== void 0 ? i + _r(l) + a : i + a;
  }, "");
}
var ze = (e) => e === 0 ? 0 : e > 0 ? 1 : -1, Ct = (e) => typeof e == "number" && e != +e, Xr = (e) => typeof e == "string" && e.indexOf("%") === e.length - 1, Z = (e) => (typeof e == "number" || e instanceof Number) && !Ct(e), Ut = (e) => Z(e) || typeof e == "string", rx = 0, bi = (e) => {
  var t = ++rx;
  return "".concat(e || "").concat(t);
}, Xe = function(t, r) {
  var n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 0, i = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : !1;
  if (!Z(t) && typeof t != "string") return n;
  var a;
  if (Xr(t)) {
    if (r == null) return n;
    var o = t.indexOf("%");
    a = r * parseFloat(t.slice(0, o)) / 100;
  } else a = +t;
  return Ct(a) && (a = n), i && r != null && a > r && (a = r), a;
}, pm = (e) => {
  if (!Array.isArray(e)) return !1;
  for (var t = e.length, r = {}, n = 0; n < t; n++) if (!r[String(e[n])]) r[String(e[n])] = !0;
  else return !0;
  return !1;
};
function ue(e, t, r) {
  return Z(e) && Z(t) ? _r(e + r * (t - e)) : t;
}
function mm(e, t, r) {
  if (!(!e || !e.length))
    return e.find((n) => n && (typeof t == "function" ? t(n) : (0, Gr.default)(n, t)) === r);
}
var pe = (e) => e === null || typeof e > "u", $i = (e) => pe(e) ? e : "".concat(e.charAt(0).toUpperCase()).concat(e.slice(1));
function nt(e) {
  return e != null;
}
function Dt() {
}
var nx = [
  "type",
  "size",
  "sizeType"
];
function Ou() {
  return Ou = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ou.apply(null, arguments);
}
function Mf(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Df(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Mf(Object(r), !0).forEach(function(n) {
      ix(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Mf(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function ix(e, t, r) {
  return (t = ax(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function ax(e) {
  var t = ox(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function ox(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function lx(e, t) {
  if (e == null) return {};
  var r, n, i = ux(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function ux(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var ym = {
  symbolCircle: Ps,
  symbolCross: Ow,
  symbolDiamond: Sw,
  symbolSquare: Ew,
  symbolStar: Cw,
  symbolTriangle: Tw,
  symbolWye: Dw
}, sx = Math.PI / 180, cx = (e) => ym["symbol".concat($i(e))] || Ps, fx = (e, t, r) => {
  if (t === "area") return e;
  switch (r) {
    case "cross":
      return 5 * e * e / 9;
    case "diamond":
      return 0.5 * e * e / Math.sqrt(3);
    case "square":
      return e * e;
    case "star":
      var n = 18 * sx;
      return 1.25 * e * e * (Math.tan(n) - Math.tan(n * 2) * Math.tan(n) ** 2);
    case "triangle":
      return Math.sqrt(3) * e * e / 4;
    case "wye":
      return (21 - 10 * Math.sqrt(3)) * e * e / 8;
    default:
      return Math.PI * e * e / 4;
  }
}, dx = (e, t) => {
  ym["symbol".concat($i(e))] = t;
}, Cs = (e) => {
  var { type: t = "circle", size: r = 64, sizeType: n = "area" } = e, i = Df(Df({}, lx(e, nx)), {}, {
    type: t,
    size: r,
    sizeType: n
  }), a = "circle";
  typeof t == "string" && (a = t);
  var o = () => {
    var f = cx(a), d = Nw().type(f).size(fx(r, n, a))();
    if (d !== null)
      return d;
  }, { className: l, cx: u, cy: s } = i, c = Ee(i);
  return Z(u) && Z(s) && Z(r) ? /* @__PURE__ */ y.createElement("path", Ou({}, c, {
    className: ie("recharts-symbols", l),
    transform: "translate(".concat(u, ", ").concat(s, ")"),
    d: o()
  })) : null;
};
Cs.registerSymbol = dx;
var gm = (e) => "radius" in e && "startAngle" in e && "endAngle" in e, Ts = (e, t) => {
  if (!e || typeof e == "function" || typeof e == "boolean") return null;
  var r = e;
  if (/* @__PURE__ */ lt(e) && (r = e.props), typeof r != "object" && typeof r != "function") return null;
  var n = {};
  return Object.keys(r).forEach((i) => {
    ws(i) && typeof r[i] == "function" && (n[i] = t || ((a) => r[i](r, a)));
  }), n;
}, vx = (e, t, r) => (n) => (e(t, r, n), null), nn = (e, t, r) => {
  if (e === null || typeof e != "object" && typeof e != "function") return null;
  var n = null;
  return Object.keys(e).forEach((i) => {
    var a = e[i];
    ws(i) && typeof a == "function" && (n || (n = {}), n[i] = vx(a, t, r));
  }), n;
};
function Nf(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function hx(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Nf(Object(r), !0).forEach(function(n) {
      px(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Nf(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function px(e, t, r) {
  return (t = mx(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function mx(e) {
  var t = yx(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function yx(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function ge(e, t) {
  var r = hx({}, e), n = t;
  return Object.keys(t).reduce((i, a) => (i[a] === void 0 && n[a] !== void 0 && (i[a] = n[a]), i), r);
}
function Ba() {
  return Ba = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ba.apply(null, arguments);
}
function $f(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function bm(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? $f(Object(r), !0).forEach(function(n) {
      gx(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : $f(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function gx(e, t, r) {
  return (t = bx(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function bx(e) {
  var t = wx(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function wx(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var mt = 32, xx = {
  align: "center",
  iconSize: 14,
  inactiveColor: "#ccc",
  layout: "horizontal",
  verticalAlign: "middle",
  labelStyle: {}
};
function _x(e) {
  if (typeof e == "object" && e !== null && "strokeDasharray" in e) return String(e.strokeDasharray);
}
function Px(e) {
  var { data: t, iconType: r, inactiveColor: n } = e, i = mt / 2, a = mt / 6, o = mt / 3, l = t.inactive ? n : t.color, u = r ?? t.type;
  if (u === "none") return null;
  if (u === "plainline") return /* @__PURE__ */ y.createElement("line", {
    strokeWidth: 4,
    fill: "none",
    stroke: l,
    strokeDasharray: _x(t.payload),
    x1: 0,
    y1: i,
    x2: mt,
    y2: i,
    className: "recharts-legend-icon"
  });
  if (u === "line") return /* @__PURE__ */ y.createElement("path", {
    strokeWidth: 4,
    fill: "none",
    stroke: l,
    d: "M0,".concat(i, "h").concat(o, `
            A`).concat(a, ",").concat(a, ",0,1,1,").concat(2 * o, ",").concat(i, `
            H`).concat(mt, "M").concat(2 * o, ",").concat(i, `
            A`).concat(a, ",").concat(a, ",0,1,1,").concat(o, ",").concat(i),
    className: "recharts-legend-icon"
  });
  if (u === "rect") return /* @__PURE__ */ y.createElement("path", {
    stroke: "none",
    fill: l,
    d: "M0,".concat(mt / 8, "h").concat(mt, "v").concat(mt * 3 / 4, "h").concat(-mt, "z"),
    className: "recharts-legend-icon"
  });
  if (/* @__PURE__ */ y.isValidElement(t.legendIcon)) {
    var s = bm({}, t);
    return delete s.legendIcon, /* @__PURE__ */ y.cloneElement(t.legendIcon, s);
  }
  return /* @__PURE__ */ y.createElement(Cs, {
    fill: l,
    cx: i,
    cy: i,
    size: mt,
    sizeType: "diameter",
    type: u
  });
}
function Ox(e) {
  var { payload: t, iconSize: r, layout: n, formatter: i, inactiveColor: a, iconType: o, labelStyle: l } = e, u = {
    x: 0,
    y: 0,
    width: mt,
    height: mt
  }, s = {
    display: n === "horizontal" ? "inline-block" : "block",
    marginRight: 10
  }, c = {
    display: "inline-block",
    verticalAlign: "middle",
    marginRight: 4
  };
  return t.map((f, d) => {
    var v = f.formatter || i, h = ie({
      "recharts-legend-item": !0,
      ["legend-item-".concat(d)]: !0,
      inactive: f.inactive
    });
    if (f.type === "none") return null;
    var m = typeof l == "object" ? bm({}, l) : {};
    m.color = f.inactive ? a : m.color || f.color;
    var g = v ? v(f.value, f, d) : f.value;
    return /* @__PURE__ */ y.createElement("li", Ba({
      className: h,
      style: s,
      key: "legend-item-".concat(d)
    }, nn(e, f, d)), /* @__PURE__ */ y.createElement(xs, {
      width: r,
      height: r,
      viewBox: u,
      style: c,
      "aria-label": "".concat(f.value, " legend icon")
    }, /* @__PURE__ */ y.createElement(Px, {
      data: f,
      iconType: o,
      inactiveColor: a
    })), /* @__PURE__ */ y.createElement("span", {
      className: "recharts-legend-item-text",
      style: m
    }, g));
  });
}
var Ax = (e) => {
  var t = ge(e, xx), { payload: r, layout: n, align: i } = t;
  if (!r || !r.length) return null;
  var a = {
    padding: 0,
    margin: 0,
    textAlign: n === "horizontal" ? i : "left"
  };
  return /* @__PURE__ */ y.createElement("ul", {
    className: "recharts-default-legend",
    style: a
  }, /* @__PURE__ */ y.createElement(Ox, Ba({}, t, { payload: r })));
}, Sx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n) {
    const i = /* @__PURE__ */ new Map();
    for (let a = 0; a < r.length; a++) {
      const o = r[a], l = n(o);
      i.has(l) || i.set(l, o);
    }
    return Array.from(i.values());
  }
  e.uniqBy = t;
})), Uo = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r;
  }
  e.identity = t;
})), Ex = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return Number.isSafeInteger(r) && r >= 0;
  }
  e.isLength = t;
})), Ms = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Ex();
  function r(n) {
    return n != null && typeof n != "function" && t.isLength(n.length);
  }
  e.isArrayLike = r;
})), kx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return typeof r == "object" && r !== null;
  }
  e.isObjectLike = t;
})), jx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Ms(), r = kx();
  function n(i) {
    return r.isObjectLike(i) && t.isArrayLike(i);
  }
  e.isArrayLikeObject = n;
})), Ix = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Is();
  function r(n) {
    return function(i) {
      return t.get(i, n);
    };
  }
  e.property = r;
})), wm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r !== null && (typeof r == "object" || typeof r == "function");
  }
  e.isObject = t;
})), xm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r == null || typeof r != "object" && typeof r != "function";
  }
  e.isPrimitive = t;
})), _m = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n) {
    return r === n || Number.isNaN(r) && Number.isNaN(n);
  }
  e.eq = t;
})), Cx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = wm(), r = xm(), n = _m();
  function i(c, f, d) {
    return typeof d != "function" ? i(c, f, () => {
    }) : a(c, f, function v(h, m, g, p, x, _) {
      const P = d(h, m, g, p, x, _);
      return P !== void 0 ? !!P : a(h, m, v, _);
    }, /* @__PURE__ */ new Map());
  }
  function a(c, f, d, v) {
    if (f === c) return !0;
    switch (typeof f) {
      case "object":
        return o(c, f, d, v);
      case "function":
        return Object.keys(f).length > 0 ? a(c, { ...f }, d, v) : n.eq(c, f);
      default:
        return t.isObject(c) ? typeof f == "string" ? f === "" : !0 : n.eq(c, f);
    }
  }
  function o(c, f, d, v) {
    if (f == null) return !0;
    if (Array.isArray(f)) return u(c, f, d, v);
    if (f instanceof Map) return l(c, f, d, v);
    if (f instanceof Set) return s(c, f, d, v);
    const h = Object.keys(f);
    if (c == null || r.isPrimitive(c)) return h.length === 0;
    if (h.length === 0) return !0;
    if (v?.has(f)) return v.get(f) === c;
    v?.set(f, c);
    try {
      for (let m = 0; m < h.length; m++) {
        const g = h[m];
        if (!r.isPrimitive(c) && !(g in c) || f[g] === void 0 && c[g] !== void 0 || f[g] === null && c[g] !== null || !d(c[g], f[g], g, c, f, v)) return !1;
      }
      return !0;
    } finally {
      v?.delete(f);
    }
  }
  function l(c, f, d, v) {
    if (f.size === 0) return !0;
    if (!(c instanceof Map)) return !1;
    for (const [h, m] of f.entries()) if (d(c.get(h), m, h, c, f, v) === !1) return !1;
    return !0;
  }
  function u(c, f, d, v) {
    if (f.length === 0) return !0;
    if (!Array.isArray(c)) return !1;
    const h = /* @__PURE__ */ new Set();
    for (let m = 0; m < f.length; m++) {
      const g = f[m];
      let p = !1;
      for (let x = 0; x < c.length; x++) {
        if (h.has(x)) continue;
        const _ = c[x];
        let P = !1;
        if (d(_, g, m, c, f, v) && (P = !0), P) {
          h.add(x), p = !0;
          break;
        }
      }
      if (!p) return !1;
    }
    return !0;
  }
  function s(c, f, d, v) {
    return f.size === 0 ? !0 : c instanceof Set ? u([...c], [...f], d, v) : !1;
  }
  e.isMatchWith = i, e.isSetMatch = s;
})), Pm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Cx();
  function r(n, i) {
    return t.isMatchWith(n, i, () => {
    });
  }
  e.isMatch = r;
})), Tx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return Object.getOwnPropertySymbols(r).filter((n) => Object.prototype.propertyIsEnumerable.call(r, n));
  }
  e.getSymbols = t;
})), Om = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r == null ? r === void 0 ? "[object Undefined]" : "[object Null]" : Object.prototype.toString.call(r);
  }
  e.getTag = t;
})), Am = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = "[object RegExp]", r = "[object String]", n = "[object Number]", i = "[object Boolean]", a = "[object Arguments]", o = "[object Symbol]", l = "[object Date]", u = "[object Map]", s = "[object Set]", c = "[object Array]", f = "[object Function]", d = "[object ArrayBuffer]", v = "[object Object]", h = "[object Error]", m = "[object DataView]", g = "[object Uint8Array]", p = "[object Uint8ClampedArray]", x = "[object Uint16Array]", _ = "[object Uint32Array]", P = "[object BigUint64Array]", A = "[object Int8Array]", O = "[object Int16Array]", j = "[object Int32Array]", T = "[object BigInt64Array]", M = "[object Float32Array]", F = "[object Float64Array]";
  e.argumentsTag = a, e.arrayBufferTag = d, e.arrayTag = c, e.bigInt64ArrayTag = T, e.bigUint64ArrayTag = P, e.booleanTag = i, e.dataViewTag = m, e.dateTag = l, e.errorTag = h, e.float32ArrayTag = M, e.float64ArrayTag = F, e.functionTag = f, e.int16ArrayTag = O, e.int32ArrayTag = j, e.int8ArrayTag = A, e.mapTag = u, e.numberTag = n, e.objectTag = v, e.regexpTag = t, e.setTag = s, e.stringTag = r, e.symbolTag = o, e.uint16ArrayTag = x, e.uint32ArrayTag = _, e.uint8ArrayTag = g, e.uint8ClampedArrayTag = p;
})), Mx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return ArrayBuffer.isView(r) && !(r instanceof DataView);
  }
  e.isTypedArray = t;
})), Sm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Tx(), r = Om(), n = Am(), i = xm(), a = Mx();
  function o(c, f) {
    return l(c, void 0, c, /* @__PURE__ */ new Map(), f);
  }
  function l(c, f, d, v = /* @__PURE__ */ new Map(), h = void 0) {
    const m = h?.(c, f, d, v);
    if (m !== void 0) return m;
    if (i.isPrimitive(c)) return c;
    if (v.has(c)) return v.get(c);
    if (Array.isArray(c)) {
      const g = new Array(c.length);
      v.set(c, g);
      for (let p = 0; p < c.length; p++) g[p] = l(c[p], p, d, v, h);
      return Object.hasOwn(c, "index") && (g.index = c.index), Object.hasOwn(c, "input") && (g.input = c.input), g;
    }
    if (c instanceof Date) return new Date(c.getTime());
    if (c instanceof RegExp) {
      const g = new RegExp(c.source, c.flags);
      return g.lastIndex = c.lastIndex, g;
    }
    if (c instanceof Map) {
      const g = /* @__PURE__ */ new Map();
      v.set(c, g);
      for (const [p, x] of c) g.set(p, l(x, p, d, v, h));
      return g;
    }
    if (c instanceof Set) {
      const g = /* @__PURE__ */ new Set();
      v.set(c, g);
      for (const p of c) g.add(l(p, void 0, d, v, h));
      return g;
    }
    if (typeof Buffer < "u" && Buffer.isBuffer(c)) return c.subarray();
    if (a.isTypedArray(c)) {
      const g = new (Object.getPrototypeOf(c)).constructor(c.length);
      v.set(c, g);
      for (let p = 0; p < c.length; p++) g[p] = l(c[p], p, d, v, h);
      return g;
    }
    if (c instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && c instanceof SharedArrayBuffer) return c.slice(0);
    if (c instanceof DataView) {
      const g = new DataView(c.buffer.slice(0), c.byteOffset, c.byteLength);
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    if (typeof File < "u" && c instanceof File) {
      const g = new File([c], c.name, { type: c.type });
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    if (typeof Blob < "u" && c instanceof Blob) {
      const g = new Blob([c], { type: c.type });
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    if (c instanceof Error) {
      const g = new c.constructor();
      return v.set(c, g), g.message = c.message, g.name = c.name, g.stack = c.stack, g.cause = c.cause, u(g, c, d, v, h), g;
    }
    if (c instanceof Boolean) {
      const g = new Boolean(c.valueOf());
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    if (c instanceof Number) {
      const g = new Number(c.valueOf());
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    if (c instanceof String) {
      const g = new String(c.valueOf());
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    if (typeof c == "object" && s(c)) {
      const g = Object.create(Object.getPrototypeOf(c));
      return v.set(c, g), u(g, c, d, v, h), g;
    }
    return c;
  }
  function u(c, f, d = c, v, h) {
    const m = [...Object.keys(f), ...t.getSymbols(f)];
    for (let g = 0; g < m.length; g++) {
      const p = m[g], x = Object.getOwnPropertyDescriptor(c, p);
      (x == null || x.writable) && (c[p] = l(f[p], p, d, v, h));
    }
  }
  function s(c) {
    switch (r.getTag(c)) {
      case n.argumentsTag:
      case n.arrayTag:
      case n.arrayBufferTag:
      case n.dataViewTag:
      case n.booleanTag:
      case n.dateTag:
      case n.float32ArrayTag:
      case n.float64ArrayTag:
      case n.int8ArrayTag:
      case n.int16ArrayTag:
      case n.int32ArrayTag:
      case n.mapTag:
      case n.numberTag:
      case n.objectTag:
      case n.regexpTag:
      case n.setTag:
      case n.stringTag:
      case n.symbolTag:
      case n.uint8ArrayTag:
      case n.uint8ClampedArrayTag:
      case n.uint16ArrayTag:
      case n.uint32ArrayTag:
        return !0;
      default:
        return !1;
    }
  }
  e.cloneDeepWith = o, e.cloneDeepWithImpl = l, e.copyProperties = u;
})), Dx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Sm();
  function r(n) {
    return t.cloneDeepWithImpl(n, void 0, n, /* @__PURE__ */ new Map(), void 0);
  }
  e.cloneDeep = r;
})), Nx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Pm(), r = Dx();
  function n(i) {
    return i = r.cloneDeep(i), (a) => t.isMatch(a, i);
  }
  e.matches = n;
})), $x = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Sm(), r = Am();
  function n(i, a) {
    return t.cloneDeepWith(i, (o, l, u, s) => {
      const c = a?.(o, l, u, s);
      if (c !== void 0) return c;
      if (typeof i == "object")
        switch (Object.prototype.toString.call(i)) {
          case r.numberTag:
          case r.stringTag:
          case r.booleanTag: {
            const f = new i.constructor(i?.valueOf());
            return t.copyProperties(f, i), f;
          }
          case r.argumentsTag: {
            const f = {};
            return t.copyProperties(f, i), f.length = i.length, f[Symbol.iterator] = i[Symbol.iterator], f;
          }
          default:
            return;
        }
    });
  }
  e.cloneDeepWith = n;
})), Lx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = $x();
  function r(n) {
    return t.cloneDeepWith(n);
  }
  e.cloneDeep = r;
})), Em = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = /^(?:0|[1-9]\d*)$/;
  function r(n, i = Number.MAX_SAFE_INTEGER) {
    switch (typeof n) {
      case "number":
        return Number.isInteger(n) && n >= 0 && n < i;
      case "symbol":
        return !1;
      case "string":
        return t.test(n);
    }
  }
  e.isIndex = r;
})), Rx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Om();
  function r(n) {
    return n !== null && typeof n == "object" && t.getTag(n) === "[object Arguments]";
  }
  e.isArguments = r;
})), Bx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = hm(), r = Em(), n = Rx(), i = js();
  function a(o, l) {
    let u;
    if (Array.isArray(l) ? u = l : typeof l == "string" && t.isDeepKey(l) && o?.[l] == null ? u = i.toPath(l) : u = [l], u.length === 0) return !1;
    let s = o;
    for (let c = 0; c < u.length; c++) {
      const f = u[c];
      if ((s == null || !Object.hasOwn(s, f)) && !((Array.isArray(s) || n.isArguments(s)) && r.isIndex(f) && f < s.length))
        return !1;
      s = s[f];
    }
    return !0;
  }
  e.has = a;
})), zx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Pm(), r = ks(), n = Lx(), i = Is(), a = Bx();
  function o(l, u) {
    switch (typeof l) {
      case "object":
        Object.is(l?.valueOf(), -0) && (l = "-0");
        break;
      case "number":
        l = r.toKey(l);
        break;
    }
    return u = n.cloneDeep(u), function(s) {
      const c = i.get(s, l);
      return c === void 0 ? a.has(s, l) : u === void 0 ? c === void 0 : t.isMatch(c, u);
    };
  }
  e.matchesProperty = o;
})), Ds = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Uo(), r = Ix(), n = Nx(), i = zx();
  function a(o) {
    if (o == null) return t.identity;
    switch (typeof o) {
      case "function":
        return o;
      case "object":
        return Array.isArray(o) && o.length === 2 ? i.matchesProperty(o[0], o[1]) : n.matches(o);
      case "string":
      case "symbol":
      case "number":
        return r.property(o);
    }
  }
  e.iteratee = a;
})), Fx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Sx(), r = Uo(), n = jx(), i = Ds();
  function a(o, l = r.identity) {
    return n.isArrayLikeObject(o) ? t.uniqBy(Array.from(o), i.iteratee(l)) : [];
  }
  e.uniqBy = a;
})), Kx = /* @__PURE__ */ J(((e, t) => {
  t.exports = Fx().uniqBy;
})), Lf = /* @__PURE__ */ Mt(Kx());
function km(e, t, r) {
  return t === !0 ? (0, Lf.default)(e, r) : typeof t == "function" ? (0, Lf.default)(e, t) : e;
}
var Ns = /* @__PURE__ */ at(null), Wx = (e) => e, he = () => {
  var e = dt(Ns);
  return e ? e.store.dispatch : Wx;
}, ja = () => {
}, Ux = () => ja, qx = (e, t) => e === t;
function G(e) {
  var t = dt(Ns), r = Ze(() => t ? (n) => {
    if (n != null)
      return e(n);
  } : ja, [t, e]);
  return (0, iw.useSyncExternalStoreWithSelector)(t ? t.subscription.addNestedSub : Ux, t ? t.store.getState : ja, t ? t.store.getState : ja, r, qx);
}
function Hx(e, t = `expected a function, instead received ${typeof e}`) {
  if (typeof e != "function") throw new TypeError(t);
}
function Vx(e, t = `expected an object, instead received ${typeof e}`) {
  if (typeof e != "object") throw new TypeError(t);
}
function Yx(e, t = "expected all items to be functions, instead received the following types: ") {
  if (!e.every((r) => typeof r == "function")) {
    const r = e.map((n) => typeof n == "function" ? `function ${n.name || "unnamed"}()` : typeof n).join(", ");
    throw new TypeError(`${t}[${r}]`);
  }
}
var Rf = (e) => Array.isArray(e) ? e : [e];
function Gx(e) {
  const t = Array.isArray(e[0]) ? e[0] : e;
  return Yx(t, "createSelector expects all input-selectors to be functions, but received the following types: "), t;
}
function Xx(e, t) {
  const r = [], { length: n } = e;
  for (let i = 0; i < n; i++) r.push(e[i].apply(null, t));
  return r;
}
var Zx = class {
  constructor(e) {
    this.value = e;
  }
  deref() {
    return this.value;
  }
}, Qx = typeof WeakRef < "u" ? WeakRef : Zx, Jx = 0, Bf = 1;
function fa() {
  return {
    s: Jx,
    v: void 0,
    o: null,
    p: null
  };
}
function jm(e, t = {}) {
  let r = fa();
  const { resultEqualityCheck: n } = t;
  let i, a = 0;
  function o() {
    let l = r;
    const { length: u } = arguments;
    for (let f = 0, d = u; f < d; f++) {
      const v = arguments[f];
      if (typeof v == "function" || typeof v == "object" && v !== null) {
        let h = l.o;
        h === null && (l.o = h = /* @__PURE__ */ new WeakMap());
        const m = h.get(v);
        m === void 0 ? (l = fa(), h.set(v, l)) : l = m;
      } else {
        let h = l.p;
        h === null && (l.p = h = /* @__PURE__ */ new Map());
        const m = h.get(v);
        m === void 0 ? (l = fa(), h.set(v, l)) : l = m;
      }
    }
    const s = l;
    let c;
    if (l.s === Bf) c = l.v;
    else if (c = e.apply(null, arguments), a++, n) {
      const f = i?.deref?.() ?? i;
      f != null && n(f, c) && (c = f, a !== 0 && a--), i = typeof c == "object" && c !== null || typeof c == "function" ? new Qx(c) : c;
    }
    return s.s = Bf, s.v = c, c;
  }
  return o.clearCache = () => {
    r = fa(), o.resetResultsCount();
  }, o.resultsCount = () => a, o.resetResultsCount = () => {
    a = 0;
  }, o;
}
function e_(e, ...t) {
  const r = typeof e == "function" ? {
    memoize: e,
    memoizeOptions: t
  } : e, n = (...i) => {
    let a = 0, o = 0, l, u = {}, s = i.pop();
    typeof s == "object" && (u = s, s = i.pop()), Hx(s, `createSelector expects an output function after the inputs, but received: [${typeof s}]`);
    const { memoize: c, memoizeOptions: f = [], argsMemoize: d = jm, argsMemoizeOptions: v = [], devModeChecks: h = {} } = {
      ...r,
      ...u
    }, m = Rf(f), g = Rf(v), p = Gx(i), x = c(function() {
      return a++, s.apply(null, arguments);
    }, ...m), _ = d(function() {
      o++;
      const A = Xx(p, arguments);
      return l = x.apply(null, A), l;
    }, ...g);
    return Object.assign(_, {
      resultFunc: s,
      memoizedResultFunc: x,
      dependencies: p,
      dependencyRecomputations: () => o,
      resetDependencyRecomputations: () => {
        o = 0;
      },
      lastResult: () => l,
      recomputations: () => a,
      resetRecomputations: () => {
        a = 0;
      },
      memoize: c,
      argsMemoize: d
    });
  };
  return Object.assign(n, { withTypes: () => n }), n;
}
var C = /* @__PURE__ */ e_(jm), t_ = Object.assign((e, t = C) => {
  Vx(e, `createStructuredSelector expects first argument to be an object where each property is a selector, instead received a ${typeof e}`);
  const r = Object.keys(e);
  return t(r.map((n) => e[n]), (...n) => n.reduce((i, a, o) => (i[r[o]] = a, i), {}));
}, { withTypes: () => t_ }), r_ = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(n) {
    return typeof n == "symbol" ? 1 : n === null ? 2 : n === void 0 ? 3 : n !== n ? 4 : 0;
  }
  var r = (n, i, a) => {
    if (n !== i) {
      const o = t(n), l = t(i);
      if (o === l && o === 0) {
        if (n < i) return a === "desc" ? 1 : -1;
        if (n > i) return a === "desc" ? -1 : 1;
      }
      return a === "desc" ? l - o : o - l;
    }
    return 0;
  };
  e.compareValues = r;
})), Im = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return typeof r == "symbol" || r instanceof Symbol;
  }
  e.isSymbol = t;
})), n_ = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Im(), r = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, n = /^\w*$/;
  function i(a, o) {
    return Array.isArray(a) ? !1 : typeof a == "number" || typeof a == "boolean" || a == null || t.isSymbol(a) ? !0 : typeof a == "string" && (n.test(a) || !r.test(a)) || o != null && Object.hasOwn(o, a);
  }
  e.isKey = i;
})), i_ = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = r_(), r = n_(), n = js();
  function i(a, o, l, u) {
    if (a == null) return [];
    l = u ? void 0 : l, Array.isArray(a) || (a = Object.values(a)), Array.isArray(o) || (o = o == null ? [null] : [o]), o.length === 0 && (o = [null]), Array.isArray(l) || (l = l == null ? [] : [l]), l = l.map((d) => String(d));
    const s = (d, v) => {
      let h = d;
      for (let m = 0; m < v.length && h != null; ++m) h = h[v[m]];
      return h;
    }, c = (d, v) => v == null || d == null ? v : typeof d == "object" && "key" in d ? Object.hasOwn(v, d.key) ? v[d.key] : s(v, d.path) : typeof d == "function" ? d(v) : Array.isArray(d) ? s(v, d) : typeof v == "object" ? v[d] : v, f = o.map((d) => (Array.isArray(d) && d.length === 1 && (d = d[0]), d == null || typeof d == "function" || Array.isArray(d) || r.isKey(d) ? d : {
      key: d,
      path: n.toPath(d)
    }));
    return a.map((d) => ({
      original: d,
      criteria: f.map((v) => c(v, d))
    })).slice().sort((d, v) => {
      for (let h = 0; h < f.length; h++) {
        const m = t.compareValues(d.criteria[h], v.criteria[h], l[h]);
        if (m !== 0) return m;
      }
      return 0;
    }).map((d) => d.original);
  }
  e.orderBy = i;
})), a_ = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n = 1) {
    const i = [], a = Math.floor(n), o = (l, u) => {
      for (let s = 0; s < l.length; s++) {
        const c = l[s];
        Array.isArray(c) && u < a ? o(c, u + 1) : i.push(c);
      }
    };
    return o(r, 0), i;
  }
  e.flatten = t;
})), Cm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Em(), r = Ms(), n = wm(), i = _m();
  function a(o, l, u) {
    return n.isObject(u) && (typeof l == "number" && r.isArrayLike(u) && t.isIndex(l) && l < u.length || typeof l == "string" && l in u) ? i.eq(u[l], o) : !1;
  }
  e.isIterateeCall = a;
})), o_ = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = i_(), r = a_(), n = Cm();
  function i(a, ...o) {
    const l = o.length;
    return l > 1 && n.isIterateeCall(a, o[0], o[1]) ? o = [] : l > 2 && n.isIterateeCall(o[0], o[1], o[2]) && (o = [o[0]]), t.orderBy(a, r.flatten(o), ["asc"]);
  }
  e.sortBy = i;
})), l_ = /* @__PURE__ */ J(((e, t) => {
  t.exports = o_().sortBy;
})), qo = /* @__PURE__ */ Mt(l_()), Tm = (e) => e.legend.settings, u_ = (e) => e.legend.size, s_ = (e) => e.legend.payload, c_ = C([s_, Tm], (e, t) => {
  var { itemSorter: r } = t, n = e.flat(1);
  return r ? (0, qo.default)(n, r) : n;
});
function f_() {
  return G(c_);
}
var da = 1;
function Mm() {
  var e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], [t, r] = ke({
    height: 0,
    left: 0,
    top: 0,
    width: 0
  });
  return [t, ce((n) => {
    if (n != null) {
      var i = n.getBoundingClientRect(), a = {
        height: i.height,
        left: i.left,
        top: i.top,
        width: i.width
      };
      (Math.abs(a.height - t.height) > da || Math.abs(a.left - t.left) > da || Math.abs(a.top - t.top) > da || Math.abs(a.width - t.width) > da) && r({
        height: a.height,
        left: a.left,
        top: a.top,
        width: a.width
      });
    }
  }, [
    t.width,
    t.height,
    t.top,
    t.left,
    ...e
  ])];
}
function Ue(e) {
  return `Minified Redux error #${e}; visit https://redux.js.org/Errors?code=${e} for the full message or use the non-minified dev environment for full errors. `;
}
var zf = typeof Symbol == "function" && Symbol.observable || "@@observable", Wl = () => Math.random().toString(36).substring(7).split("").join("."), za = {
  INIT: `@@redux/INIT${/* @__PURE__ */ Wl()}`,
  REPLACE: `@@redux/REPLACE${/* @__PURE__ */ Wl()}`,
  PROBE_UNKNOWN_ACTION: () => `@@redux/PROBE_UNKNOWN_ACTION${Wl()}`
};
function $s(e) {
  if (typeof e != "object" || e === null) return !1;
  let t = e;
  for (; Object.getPrototypeOf(t) !== null; ) t = Object.getPrototypeOf(t);
  return Object.getPrototypeOf(e) === t || Object.getPrototypeOf(e) === null;
}
function Dm(e, t, r) {
  if (typeof e != "function") throw new Error(Ue(2));
  if (typeof t == "function" && typeof r == "function" || typeof r == "function" && typeof arguments[3] == "function") throw new Error(Ue(0));
  if (typeof t == "function" && typeof r > "u" && (r = t, t = void 0), typeof r < "u") {
    if (typeof r != "function") throw new Error(Ue(1));
    return r(Dm)(e, t);
  }
  let n = e, i = t, a = /* @__PURE__ */ new Map(), o = a, l = 0, u = !1;
  function s() {
    o === a && (o = /* @__PURE__ */ new Map(), a.forEach((m, g) => {
      o.set(g, m);
    }));
  }
  function c() {
    if (u) throw new Error(Ue(3));
    return i;
  }
  function f(m) {
    if (typeof m != "function") throw new Error(Ue(4));
    if (u) throw new Error(Ue(5));
    let g = !0;
    s();
    const p = l++;
    return o.set(p, m), function() {
      if (g) {
        if (u) throw new Error(Ue(6));
        g = !1, s(), o.delete(p), a = null;
      }
    };
  }
  function d(m) {
    if (!$s(m)) throw new Error(Ue(7));
    if (typeof m.type > "u") throw new Error(Ue(8));
    if (typeof m.type != "string") throw new Error(Ue(17));
    if (u) throw new Error(Ue(9));
    try {
      u = !0, i = n(i, m);
    } finally {
      u = !1;
    }
    return (a = o).forEach((g) => {
      g();
    }), m;
  }
  function v(m) {
    if (typeof m != "function") throw new Error(Ue(10));
    n = m, d({ type: za.REPLACE });
  }
  function h() {
    const m = f;
    return {
      subscribe(g) {
        if (typeof g != "object" || g === null) throw new Error(Ue(11));
        function p() {
          const x = g;
          x.next && x.next(c());
        }
        return p(), { unsubscribe: m(p) };
      },
      [zf]() {
        return this;
      }
    };
  }
  return d({ type: za.INIT }), {
    dispatch: d,
    subscribe: f,
    getState: c,
    replaceReducer: v,
    [zf]: h
  };
}
function d_(e) {
  Object.keys(e).forEach((t) => {
    const r = e[t];
    if (typeof r(void 0, { type: za.INIT }) > "u") throw new Error(Ue(12));
    if (typeof r(void 0, { type: za.PROBE_UNKNOWN_ACTION() }) > "u") throw new Error(Ue(13));
  });
}
function Nm(e) {
  const t = Object.keys(e), r = {};
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    typeof e[o] == "function" && (r[o] = e[o]);
  }
  const n = Object.keys(r);
  let i;
  try {
    d_(r);
  } catch (a) {
    i = a;
  }
  return function(o = {}, l) {
    if (i) throw i;
    let u = !1;
    const s = {};
    for (let c = 0; c < n.length; c++) {
      const f = n[c], d = r[f], v = o[f], h = d(v, l);
      if (typeof h > "u")
        throw l && l.type, new Error(Ue(14));
      s[f] = h, u = u || h !== v;
    }
    return u = u || n.length !== Object.keys(o).length, u ? s : o;
  };
}
function Fa(...e) {
  return e.length === 0 ? (t) => t : e.length === 1 ? e[0] : e.reduce((t, r) => (...n) => t(r(...n)));
}
function v_(...e) {
  return (t) => (r, n) => {
    const i = t(r, n);
    let a = () => {
      throw new Error(Ue(15));
    };
    const o = {
      getState: i.getState,
      dispatch: (l, ...u) => a(l, ...u)
    };
    return a = Fa(...e.map((l) => l(o)))(i.dispatch), {
      ...i,
      dispatch: a
    };
  };
}
function $m(e) {
  return $s(e) && "type" in e && typeof e.type == "string";
}
var Lm = /* @__PURE__ */ Symbol.for("immer-nothing"), Ff = /* @__PURE__ */ Symbol.for("immer-draftable"), tt = /* @__PURE__ */ Symbol.for("immer-state");
function St(e, ...t) {
  throw new Error(`[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`);
}
var ot = Object, Tn = ot.getPrototypeOf, Ka = "constructor", Ho = "prototype", Au = "configurable", Wa = "enumerable", Ia = "writable", wi = "value", ur = (e) => !!e && !!e[tt];
function Tt(e) {
  return e ? Rm(e) || Yo(e) || !!e[Ff] || !!e[Ka]?.[Ff] || Go(e) || Xo(e) : !1;
}
var h_ = ot[Ho][Ka].toString(), Kf = /* @__PURE__ */ new WeakMap();
function Rm(e) {
  if (!e || !Ls(e)) return !1;
  const t = Tn(e);
  if (t === null || t === ot[Ho]) return !0;
  const r = ot.hasOwnProperty.call(t, Ka) && t[Ka];
  if (r === Object) return !0;
  if (!wn(r)) return !1;
  let n = Kf.get(r);
  return n === void 0 && (n = Function.toString.call(r), Kf.set(r, n)), n === h_;
}
function Vo(e, t, r = !0) {
  Li(e) === 0 ? (r ? Reflect.ownKeys(e) : ot.keys(e)).forEach((n) => {
    t(n, e[n], e);
  }) : e.forEach((n, i) => t(i, n, e));
}
function Li(e) {
  const t = e[tt];
  return t ? t.type_ : Yo(e) ? 1 : Go(e) ? 2 : Xo(e) ? 3 : 0;
}
var Wf = (e, t, r = Li(e)) => r === 2 ? e.has(t) : ot[Ho].hasOwnProperty.call(e, t), Su = (e, t, r = Li(e)) => r === 2 ? e.get(t) : e[t], Ua = (e, t, r, n = Li(e)) => {
  n === 2 ? e.set(t, r) : n === 3 ? e.add(r) : e[t] = r;
};
function p_(e, t) {
  return e === t ? e !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
var Yo = Array.isArray, Go = (e) => e instanceof Map, Xo = (e) => e instanceof Set, Ls = (e) => typeof e == "object", wn = (e) => typeof e == "function", Ul = (e) => typeof e == "boolean";
function m_(e) {
  const t = +e;
  return Number.isInteger(t) && String(t) === e;
}
var tr = (e) => e.copy_ || e.base_, Rs = (e) => e.modified_ ? e.copy_ : e.base_;
function Eu(e, t) {
  if (Go(e)) return new Map(e);
  if (Xo(e)) return new Set(e);
  if (Yo(e)) return Array[Ho].slice.call(e);
  const r = Rm(e);
  if (t === !0 || t === "class_only" && !r) {
    const n = ot.getOwnPropertyDescriptors(e);
    delete n[tt];
    let i = Reflect.ownKeys(n);
    for (let a = 0; a < i.length; a++) {
      const o = i[a], l = n[o];
      l[Ia] === !1 && (l[Ia] = !0, l[Au] = !0), (l.get || l.set) && (n[o] = {
        [Au]: !0,
        [Ia]: !0,
        [Wa]: l[Wa],
        [wi]: e[o]
      });
    }
    return ot.create(Tn(e), n);
  } else {
    const n = Tn(e);
    if (n !== null && r) return { ...e };
    const i = ot.create(n);
    return ot.assign(i, e);
  }
}
function Bs(e, t = !1) {
  return Zo(e) || ur(e) || !Tt(e) || (Li(e) > 1 && ot.defineProperties(e, {
    set: va,
    add: va,
    clear: va,
    delete: va
  }), ot.freeze(e), t && Vo(e, (r, n) => {
    Bs(n, !0);
  }, !1)), e;
}
function y_() {
  St(2);
}
var va = { [wi]: y_ };
function Zo(e) {
  return e === null || !Ls(e) ? !0 : ot.isFrozen(e);
}
var qa = "MapSet", ku = "Patches", Uf = "ArrayMethods", Bm = {};
function Zr(e) {
  const t = Bm[e];
  return t || St(0, e), t;
}
var qf = (e) => !!Bm[e], xi, zm = () => xi, g_ = (e, t) => ({
  drafts_: [],
  parent_: e,
  immer_: t,
  canAutoFreeze_: !0,
  unfinalizedDrafts_: 0,
  handledSet_: /* @__PURE__ */ new Set(),
  processedForPatches_: /* @__PURE__ */ new Set(),
  mapSetPlugin_: qf(qa) ? Zr(qa) : void 0,
  arrayMethodsPlugin_: qf(Uf) ? Zr(Uf) : void 0
});
function Hf(e, t) {
  t && (e.patchPlugin_ = Zr(ku), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function ju(e) {
  Iu(e), e.drafts_.forEach(b_), e.drafts_ = null;
}
function Iu(e) {
  e === xi && (xi = e.parent_);
}
var Vf = (e) => xi = g_(xi, e);
function b_(e) {
  const t = e[tt];
  t.type_ === 0 || t.type_ === 1 ? t.revoke_() : t.revoked_ = !0;
}
function Yf(e, t) {
  t.unfinalizedDrafts_ = t.drafts_.length;
  const r = t.drafts_[0];
  if (e !== void 0 && e !== r) {
    r[tt].modified_ && (ju(t), St(4)), Tt(e) && (e = Gf(t, e));
    const { patchPlugin_: n } = t;
    n && n.generateReplacementPatches_(r[tt].base_, e, t);
  } else e = Gf(t, r);
  return w_(t, e, !0), ju(t), t.patches_ && t.patchListener_(t.patches_, t.inversePatches_), e !== Lm ? e : void 0;
}
function Gf(e, t) {
  if (Zo(t)) return t;
  const r = t[tt];
  if (!r) return Ha(t, e.handledSet_, e);
  if (!Qo(r, e)) return t;
  if (!r.modified_) return r.base_;
  if (!r.finalized_) {
    const { callbacks_: n } = r;
    if (n) for (; n.length > 0; ) n.pop()(e);
    Wm(r, e);
  }
  return r.copy_;
}
function w_(e, t, r = !1) {
  !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_ && Bs(t, r);
}
function Fm(e) {
  e.finalized_ = !0, e.scope_.unfinalizedDrafts_--;
}
var Qo = (e, t) => e.scope_ === t, x_ = [];
function Km(e, t, r, n) {
  const i = tr(e), a = e.type_;
  if (n !== void 0 && Su(i, n, a) === t) {
    Ua(i, n, r, a);
    return;
  }
  if (!e.draftLocations_) {
    const l = e.draftLocations_ = /* @__PURE__ */ new Map();
    Vo(i, (u, s) => {
      if (ur(s)) {
        const c = l.get(s) || [];
        c.push(u), l.set(s, c);
      }
    });
  }
  const o = e.draftLocations_.get(t) ?? x_;
  for (const l of o) Ua(i, l, r, a);
}
function __(e, t, r) {
  e.callbacks_.push(function(i) {
    const a = t;
    if (!a || !Qo(a, i)) return;
    i.mapSetPlugin_?.fixSetContents(a);
    const o = Rs(a);
    Km(e, a.draft_ ?? a, o, r), Wm(a, i);
  });
}
function Wm(e, t) {
  if (e.modified_ && !e.finalized_ && (e.type_ === 3 || e.type_ === 1 && e.allIndicesReassigned_ || (e.assigned_?.size ?? 0) > 0)) {
    const { patchPlugin_: r } = t;
    if (r) {
      const n = r.getPath(e);
      n && r.generatePatches_(e, n, t);
    }
    Fm(e);
  }
}
function P_(e, t, r) {
  const { scope_: n } = e;
  if (ur(r)) {
    const i = r[tt];
    Qo(i, n) && i.callbacks_.push(function() {
      Ca(e), Km(e, r, Rs(i), t);
    });
  } else Tt(r) && e.callbacks_.push(function() {
    const a = tr(e);
    e.type_ === 3 ? a.has(r) && Ha(r, n.handledSet_, n) : Su(a, t, e.type_) === r && n.drafts_.length > 1 && (e.assigned_.get(t) ?? !1) === !0 && e.copy_ && Ha(Su(e.copy_, t, e.type_), n.handledSet_, n);
  });
}
function Ha(e, t, r) {
  return !r.immer_.autoFreeze_ && r.unfinalizedDrafts_ < 1 || ur(e) || t.has(e) || !Tt(e) || Zo(e) || (t.add(e), Vo(e, (n, i) => {
    if (ur(i)) {
      const a = i[tt];
      Qo(a, r) && (Ua(e, n, Rs(a), e.type_), Fm(a));
    } else Tt(i) && Ha(i, t, r);
  })), e;
}
function O_(e, t) {
  const r = Yo(e), n = {
    type_: r ? 1 : 0,
    scope_: t ? t.scope_ : zm(),
    modified_: !1,
    finalized_: !1,
    assigned_: void 0,
    parent_: t,
    base_: e,
    draft_: null,
    copy_: null,
    revoke_: null,
    isManual_: !1,
    callbacks_: void 0
  };
  let i = n, a = Va;
  r && (i = [n], a = _i);
  const { revoke: o, proxy: l } = Proxy.revocable(i, a);
  return n.draft_ = l, n.revoke_ = o, [l, n];
}
var Va = {
  get(e, t) {
    if (t === tt) return e;
    let r = e.scope_.arrayMethodsPlugin_;
    const n = e.type_ === 1 && typeof t == "string";
    if (n && r?.isArrayOperationMethod(t))
      return r.createMethodInterceptor(e, t);
    const i = tr(e);
    if (!Wf(i, t, e.type_)) return A_(e, i, t);
    const a = i[t];
    if (e.finalized_ || !Tt(a) || n && e.operationMethod && r?.isMutatingArrayMethod(e.operationMethod) && m_(t)) return a;
    if (a === ql(e.base_, t)) {
      Ca(e);
      const o = e.type_ === 1 ? +t : t, l = Tu(e.scope_, a, e, o);
      return e.copy_[o] = l;
    }
    return a;
  },
  has(e, t) {
    return t in tr(e);
  },
  ownKeys(e) {
    return Reflect.ownKeys(tr(e));
  },
  set(e, t, r) {
    const n = Um(tr(e), t);
    if (n?.set)
      return n.set.call(e.draft_, r), !0;
    if (!e.modified_) {
      const i = ql(tr(e), t), a = i?.[tt];
      if (a && a.base_ === r)
        return e.copy_[t] = r, e.assigned_.set(t, !1), !0;
      if (p_(r, i) && (r !== void 0 || Wf(e.base_, t, e.type_))) return !0;
      Ca(e), Cu(e);
    }
    return e.copy_[t] === r && (r !== void 0 || t in e.copy_) || Number.isNaN(r) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = r, e.assigned_.set(t, !0), P_(e, t, r)), !0;
  },
  deleteProperty(e, t) {
    return Ca(e), ql(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_.set(t, !1), Cu(e)) : e.assigned_.delete(t), e.copy_ && delete e.copy_[t], !0;
  },
  getOwnPropertyDescriptor(e, t) {
    const r = tr(e), n = Reflect.getOwnPropertyDescriptor(r, t);
    return n && {
      [Ia]: !0,
      [Au]: e.type_ !== 1 || t !== "length",
      [Wa]: n[Wa],
      [wi]: r[t]
    };
  },
  defineProperty() {
    St(11);
  },
  getPrototypeOf(e) {
    return Tn(e.base_);
  },
  setPrototypeOf() {
    St(12);
  }
}, _i = {};
for (let e in Va) {
  let t = Va[e];
  _i[e] = function() {
    const r = arguments;
    return r[0] = r[0][0], t.apply(this, r);
  };
}
_i.deleteProperty = function(e, t) {
  return _i.set.call(this, e, t, void 0);
};
_i.set = function(e, t, r) {
  return Va.set.call(this, e[0], t, r, e[0]);
};
function ql(e, t) {
  const r = e[tt];
  return (r ? tr(r) : e)[t];
}
function A_(e, t, r) {
  const n = Um(t, r);
  return n ? wi in n ? n[wi] : n.get?.call(e.draft_) : void 0;
}
function Um(e, t) {
  if (!(t in e)) return;
  let r = Tn(e);
  for (; r; ) {
    const n = Object.getOwnPropertyDescriptor(r, t);
    if (n) return n;
    r = Tn(r);
  }
}
function Cu(e) {
  e.modified_ || (e.modified_ = !0, e.parent_ && Cu(e.parent_));
}
function Ca(e) {
  e.copy_ || (e.assigned_ = /* @__PURE__ */ new Map(), e.copy_ = Eu(e.base_, e.scope_.immer_.useStrictShallowCopy_));
}
var S_ = class {
  constructor(e) {
    this.autoFreeze_ = !0, this.useStrictShallowCopy_ = !1, this.useStrictIteration_ = !1, this.produce = (t, r, n) => {
      if (wn(t) && !wn(r)) {
        const a = r;
        r = t;
        const o = this;
        return function(u = a, ...s) {
          return o.produce(u, (c) => r.call(this, c, ...s));
        };
      }
      wn(r) || St(6), n !== void 0 && !wn(n) && St(7);
      let i;
      if (Tt(t)) {
        const a = Vf(this), o = Tu(a, t, void 0);
        let l = !0;
        try {
          i = r(o), l = !1;
        } finally {
          l ? ju(a) : Iu(a);
        }
        return Hf(a, n), Yf(i, a);
      } else if (!t || !Ls(t)) {
        if (i = r(t), i === void 0 && (i = t), i === Lm && (i = void 0), this.autoFreeze_ && Bs(i, !0), n) {
          const a = [], o = [];
          Zr(ku).generateReplacementPatches_(t, i, {
            patches_: a,
            inversePatches_: o
          }), n(a, o);
        }
        return i;
      } else St(1, t);
    }, this.produceWithPatches = (t, r) => {
      if (wn(t)) return (a, ...o) => this.produceWithPatches(a, (l) => t(l, ...o));
      let n, i;
      return [
        this.produce(t, r, (a, o) => {
          n = a, i = o;
        }),
        n,
        i
      ];
    }, Ul(e?.autoFreeze) && this.setAutoFreeze(e.autoFreeze), Ul(e?.useStrictShallowCopy) && this.setUseStrictShallowCopy(e.useStrictShallowCopy), Ul(e?.useStrictIteration) && this.setUseStrictIteration(e.useStrictIteration);
  }
  createDraft(e) {
    Tt(e) || St(8), ur(e) && (e = gt(e));
    const t = Vf(this), r = Tu(t, e, void 0);
    return r[tt].isManual_ = !0, Iu(t), r;
  }
  finishDraft(e, t) {
    const r = e && e[tt];
    (!r || !r.isManual_) && St(9);
    const { scope_: n } = r;
    return Hf(n, t), Yf(void 0, n);
  }
  setAutoFreeze(e) {
    this.autoFreeze_ = e;
  }
  setUseStrictShallowCopy(e) {
    this.useStrictShallowCopy_ = e;
  }
  setUseStrictIteration(e) {
    this.useStrictIteration_ = e;
  }
  shouldUseStrictIteration() {
    return this.useStrictIteration_;
  }
  applyPatches(e, t) {
    let r;
    for (r = t.length - 1; r >= 0; r--) {
      const i = t[r];
      if (i.path.length === 0 && i.op === "replace") {
        e = i.value;
        break;
      }
    }
    r > -1 && (t = t.slice(r + 1));
    const n = Zr(ku).applyPatches_;
    return ur(e) ? n(e, t) : this.produce(e, (i) => n(i, t));
  }
};
function Tu(e, t, r, n) {
  const [i, a] = Go(t) ? Zr(qa).proxyMap_(t, r) : Xo(t) ? Zr(qa).proxySet_(t, r) : O_(t, r);
  return (r?.scope_ ?? zm()).drafts_.push(i), a.callbacks_ = r?.callbacks_ ?? [], a.key_ = n, r && n !== void 0 ? __(r, a, n) : a.callbacks_.push(function(l) {
    l.mapSetPlugin_?.fixSetContents(a);
    const { patchPlugin_: u } = l;
    a.modified_ && u && u.generatePatches_(a, [], l);
  }), i;
}
function gt(e) {
  return ur(e) || St(10, e), qm(e);
}
function qm(e) {
  if (!Tt(e) || Zo(e)) return e;
  const t = e[tt];
  let r, n = !0;
  if (t) {
    if (!t.modified_) return t.base_;
    t.finalized_ = !0, r = Eu(e, t.scope_.immer_.useStrictShallowCopy_), n = t.scope_.immer_.shouldUseStrictIteration();
  } else r = Eu(e, !0);
  return Vo(r, (i, a) => {
    Ua(r, i, qm(a));
  }, n), t && (t.finalized_ = !1), r;
}
var E_ = new S_(), Hm = E_.produce;
function Vm(e) {
  return ({ dispatch: r, getState: n }) => (i) => (a) => typeof a == "function" ? a(r, n, e) : i(a);
}
var k_ = Vm(), j_ = Vm, I_ = typeof window < "u" && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ : function() {
  if (arguments.length !== 0)
    return typeof arguments[0] == "object" ? Fa : Fa.apply(null, arguments);
};
typeof window < "u" && window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__;
function st(e, t) {
  function r(...n) {
    if (t) {
      let i = t(...n);
      if (!i) throw new Error(ut(0));
      return {
        type: e,
        payload: i.payload,
        ..."meta" in i && { meta: i.meta },
        ..."error" in i && { error: i.error }
      };
    }
    return {
      type: e,
      payload: n[0]
    };
  }
  return r.toString = () => `${e}`, r.type = e, r.match = (n) => $m(n) && n.type === e, r;
}
var Ym = class vi extends Array {
  constructor(...t) {
    super(...t), Object.setPrototypeOf(this, vi.prototype);
  }
  static get [Symbol.species]() {
    return vi;
  }
  concat(...t) {
    return super.concat.apply(this, t);
  }
  prepend(...t) {
    return t.length === 1 && Array.isArray(t[0]) ? new vi(...t[0].concat(this)) : new vi(...t.concat(this));
  }
};
function Xf(e) {
  return Tt(e) ? Hm(e, () => {
  }) : e;
}
function ha(e, t, r) {
  return e.has(t) ? e.get(t) : e.set(t, r(t)).get(t);
}
function C_(e) {
  return typeof e == "boolean";
}
var T_ = () => function(t) {
  const { thunk: r = !0, immutableCheck: n = !0, serializableCheck: i = !0, actionCreatorCheck: a = !0 } = t ?? {};
  let o = new Ym();
  return r && (C_(r) ? o.push(k_) : o.push(j_(r.extraArgument))), o;
}, Gm = "RTK_autoBatch", be = () => (e) => ({
  payload: e,
  meta: { [Gm]: !0 }
}), Zf = (e) => (t) => {
  setTimeout(t, e);
}, Xm = (e = { type: "raf" }) => (t) => (...r) => {
  const n = t(...r);
  let i = !0, a = !1, o = !1;
  const l = /* @__PURE__ */ new Set(), u = e.type === "tick" ? queueMicrotask : e.type === "raf" ? typeof window < "u" && window.requestAnimationFrame ? window.requestAnimationFrame : Zf(10) : e.type === "callback" ? e.queueNotification : Zf(e.timeout), s = () => {
    o = !1, a && (a = !1, l.forEach((c) => c()));
  };
  return Object.assign({}, n, {
    subscribe(c) {
      const f = () => i && c(), d = n.subscribe(f);
      return l.add(c), () => {
        d(), l.delete(c);
      };
    },
    dispatch(c) {
      try {
        return i = !c?.meta?.[Gm], a = !i, a && (o || (o = !0, u(s))), n.dispatch(c);
      } finally {
        i = !0;
      }
    }
  });
}, M_ = (e) => function(r) {
  const { autoBatch: n = !0 } = r ?? {};
  let i = new Ym(e);
  return n && i.push(Xm(typeof n == "object" ? n : void 0)), i;
};
function D_(e) {
  const t = T_(), { reducer: r = void 0, middleware: n, devTools: i = !0, duplicateMiddlewareCheck: a = !0, preloadedState: o = void 0, enhancers: l = void 0 } = e || {};
  let u;
  if (typeof r == "function") u = r;
  else if ($s(r)) u = Nm(r);
  else throw new Error(ut(1));
  let s;
  typeof n == "function" ? s = n(t) : s = t();
  let c = Fa;
  i && (c = I_({
    trace: !1,
    ...typeof i == "object" && i
  }));
  const f = M_(v_(...s));
  let d = typeof l == "function" ? l(f) : f();
  const v = c(...d);
  return Dm(u, o, v);
}
function Zm(e) {
  const t = {}, r = [];
  let n;
  const i = {
    addCase(a, o) {
      const l = typeof a == "string" ? a : a.type;
      if (!l) throw new Error(ut(28));
      if (l in t) throw new Error(ut(29));
      return t[l] = o, i;
    },
    addAsyncThunk(a, o) {
      return o.pending && (t[a.pending.type] = o.pending), o.rejected && (t[a.rejected.type] = o.rejected), o.fulfilled && (t[a.fulfilled.type] = o.fulfilled), o.settled && r.push({
        matcher: a.settled,
        reducer: o.settled
      }), i;
    },
    addMatcher(a, o) {
      return r.push({
        matcher: a,
        reducer: o
      }), i;
    },
    addDefaultCase(a) {
      return n = a, i;
    }
  };
  return e(i), [
    t,
    r,
    n
  ];
}
function N_(e) {
  return typeof e == "function";
}
function $_(e, t) {
  let [r, n, i] = Zm(t), a;
  if (N_(e)) a = () => Xf(e());
  else {
    const l = Xf(e);
    a = () => l;
  }
  function o(l = a(), u) {
    let s = [r[u.type], ...n.filter(({ matcher: c }) => c(u)).map(({ reducer: c }) => c)];
    return s.filter((c) => !!c).length === 0 && (s = [i]), s.reduce((c, f) => {
      if (f) if (ur(c)) {
        const d = f(c, u);
        return d === void 0 ? c : d;
      } else {
        if (Tt(c))
          return Hm(c, (d) => f(d, u));
        {
          const d = f(c, u);
          if (d === void 0) {
            if (c === null) return c;
            throw Error("A case reducer on a non-draftable value must not return undefined");
          }
          return d;
        }
      }
      return c;
    }, l);
  }
  return o.getInitialState = a, o;
}
var L_ = "ModuleSymbhasOwnPr-0123456789ABCDEFGHNRVfgctiUvz_KqYTJkLxpZXIjQW", R_ = (e = 21) => {
  let t = "", r = e;
  for (; r--; ) t += L_[Math.random() * 64 | 0];
  return t;
}, B_ = /* @__PURE__ */ Symbol.for("rtk-slice-createasyncthunk");
function z_(e, t) {
  return `${e}/${t}`;
}
function F_({ creators: e } = {}) {
  const t = e?.asyncThunk?.[B_];
  return function(n) {
    const { name: i, reducerPath: a = i } = n;
    if (!i) throw new Error(ut(11));
    const o = (typeof n.reducers == "function" ? n.reducers(W_()) : n.reducers) || {}, l = Object.keys(o), u = {
      sliceCaseReducersByName: {},
      sliceCaseReducersByType: {},
      actionCreators: {},
      sliceMatchers: []
    }, s = {
      addCase(_, P) {
        const A = typeof _ == "string" ? _ : _.type;
        if (!A) throw new Error(ut(12));
        if (A in u.sliceCaseReducersByType) throw new Error(ut(13));
        return u.sliceCaseReducersByType[A] = P, s;
      },
      addMatcher(_, P) {
        return u.sliceMatchers.push({
          matcher: _,
          reducer: P
        }), s;
      },
      exposeAction(_, P) {
        return u.actionCreators[_] = P, s;
      },
      exposeCaseReducer(_, P) {
        return u.sliceCaseReducersByName[_] = P, s;
      }
    };
    l.forEach((_) => {
      const P = o[_], A = {
        reducerName: _,
        type: z_(i, _),
        createNotation: typeof n.reducers == "function"
      };
      q_(P) ? V_(A, P, s, t) : U_(A, P, s);
    });
    function c() {
      const [_ = {}, P = [], A = void 0] = typeof n.extraReducers == "function" ? Zm(n.extraReducers) : [n.extraReducers], O = {
        ..._,
        ...u.sliceCaseReducersByType
      };
      return $_(n.initialState, (j) => {
        for (let T in O) j.addCase(T, O[T]);
        for (let T of u.sliceMatchers) j.addMatcher(T.matcher, T.reducer);
        for (let T of P) j.addMatcher(T.matcher, T.reducer);
        A && j.addDefaultCase(A);
      });
    }
    const f = (_) => _, d = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new WeakMap();
    let h;
    function m(_, P) {
      return h || (h = c()), h(_, P);
    }
    function g() {
      return h || (h = c()), h.getInitialState();
    }
    function p(_, P = !1) {
      function A(j) {
        let T = j[_];
        return typeof T > "u" && P && (T = ha(v, A, g)), T;
      }
      function O(j = f) {
        return ha(ha(d, P, () => /* @__PURE__ */ new WeakMap()), j, () => {
          const T = {};
          for (const [M, F] of Object.entries(n.selectors ?? {})) T[M] = K_(F, j, () => ha(v, j, g), P);
          return T;
        });
      }
      return {
        reducerPath: _,
        getSelectors: O,
        get selectors() {
          return O(A);
        },
        selectSlice: A
      };
    }
    const x = {
      name: i,
      reducer: m,
      actions: u.actionCreators,
      caseReducers: u.sliceCaseReducersByName,
      getInitialState: g,
      ...p(a),
      injectInto(_, { reducerPath: P, ...A } = {}) {
        const O = P ?? a;
        return _.inject({
          reducerPath: O,
          reducer: m
        }, A), {
          ...x,
          ...p(O, !0)
        };
      }
    };
    return x;
  };
}
function K_(e, t, r, n) {
  function i(a, ...o) {
    let l = t(a);
    return typeof l > "u" && n && (l = r()), e(l, ...o);
  }
  return i.unwrapped = e, i;
}
var Qe = /* @__PURE__ */ F_();
function W_() {
  function e(t, r) {
    return {
      _reducerDefinitionType: "asyncThunk",
      payloadCreator: t,
      ...r
    };
  }
  return e.withTypes = () => e, {
    reducer(t) {
      return Object.assign({ [t.name](...r) {
        return t(...r);
      } }[t.name], { _reducerDefinitionType: "reducer" });
    },
    preparedReducer(t, r) {
      return {
        _reducerDefinitionType: "reducerWithPrepare",
        prepare: t,
        reducer: r
      };
    },
    asyncThunk: e
  };
}
function U_({ type: e, reducerName: t, createNotation: r }, n, i) {
  let a, o;
  if ("reducer" in n) {
    if (r && !H_(n)) throw new Error(ut(17));
    a = n.reducer, o = n.prepare;
  } else a = n;
  i.addCase(e, a).exposeCaseReducer(t, a).exposeAction(t, o ? st(e, o) : st(e));
}
function q_(e) {
  return e._reducerDefinitionType === "asyncThunk";
}
function H_(e) {
  return e._reducerDefinitionType === "reducerWithPrepare";
}
function V_({ type: e, reducerName: t }, r, n, i) {
  if (!i) throw new Error(ut(18));
  const { payloadCreator: a, fulfilled: o, pending: l, rejected: u, settled: s, options: c } = r, f = i(e, a, c);
  n.exposeAction(t, f), o && n.addCase(f.fulfilled, o), l && n.addCase(f.pending, l), u && n.addCase(f.rejected, u), s && n.addMatcher(f.settled, s), n.exposeCaseReducer(t, {
    fulfilled: o || pa,
    pending: l || pa,
    rejected: u || pa,
    settled: s || pa
  });
}
function pa() {
}
var Y_ = "task", Qm = "listener", Jm = "completed", zs = "cancelled", G_ = `task-${zs}`, X_ = `task-${Jm}`, Mu = `${Qm}-${zs}`, Z_ = `${Qm}-${Jm}`, Jo = class {
  constructor(e) {
    this.code = e, this.message = `${Y_} ${zs} (reason: ${e})`;
  }
  name = "TaskAbortError";
  message;
}, Fs = (e, t) => {
  if (typeof e != "function") throw new TypeError(ut(32));
}, Ya = () => {
}, ey = (e, t = Ya) => (e.catch(t), e), ty = (e, t) => (e.addEventListener("abort", t, { once: !0 }), () => e.removeEventListener("abort", t)), qr = (e) => {
  if (e.aborted) throw new Jo(e.reason);
};
function ry(e, t) {
  let r = Ya;
  return new Promise((n, i) => {
    const a = () => i(new Jo(e.reason));
    if (e.aborted) {
      a();
      return;
    }
    r = ty(e, a), t.finally(() => r()).then(n, i);
  }).finally(() => {
    r = Ya;
  });
}
var Q_ = async (e, t) => {
  try {
    return await Promise.resolve(), {
      status: "ok",
      value: await e()
    };
  } catch (r) {
    return {
      status: r instanceof Jo ? "cancelled" : "rejected",
      error: r
    };
  } finally {
    t?.();
  }
}, Ga = (e) => (t) => ey(ry(e, t).then((r) => (qr(e), r))), ny = (e) => {
  const t = Ga(e);
  return (r) => t(new Promise((n) => setTimeout(n, r)));
}, { assign: Sn } = Object, Qf = {}, el = "listenerMiddleware", J_ = (e, t) => {
  const r = (n) => ty(e, () => n.abort(e.reason));
  return (n, i) => {
    Fs(n, "taskExecutor");
    const a = new AbortController();
    r(a);
    const o = Q_(async () => {
      qr(e), qr(a.signal);
      const l = await n({
        pause: Ga(a.signal),
        delay: ny(a.signal),
        signal: a.signal
      });
      return qr(a.signal), l;
    }, () => a.abort(X_));
    return i?.autoJoin && t.push(o.catch(Ya)), {
      result: Ga(e)(o),
      cancel() {
        a.abort(G_);
      }
    };
  };
}, eP = (e, t) => {
  const r = async (n, i) => {
    qr(t);
    let a = () => {
    };
    const o = [new Promise((l, u) => {
      let s = e({
        predicate: n,
        effect: (c, f) => {
          f.unsubscribe(), l([
            c,
            f.getState(),
            f.getOriginalState()
          ]);
        }
      });
      a = () => {
        s(), u();
      };
    })];
    i != null && o.push(new Promise((l) => setTimeout(l, i, null)));
    try {
      const l = await ry(t, Promise.race(o));
      return qr(t), l;
    } finally {
      a();
    }
  };
  return (n, i) => ey(r(n, i));
}, iy = (e) => {
  let { type: t, actionCreator: r, matcher: n, predicate: i, effect: a } = e;
  if (t) i = st(t).match;
  else if (r)
    t = r.type, i = r.match;
  else if (n) i = n;
  else if (!i)
    throw new Error(ut(21));
  return Fs(a, "options.listener"), {
    predicate: i,
    type: t,
    effect: a
  };
}, ay = /* @__PURE__ */ Sn((e) => {
  const { type: t, predicate: r, effect: n } = iy(e);
  return {
    id: R_(),
    effect: n,
    type: t,
    predicate: r,
    pending: /* @__PURE__ */ new Set(),
    unsubscribe: () => {
      throw new Error(ut(22));
    }
  };
}, { withTypes: () => ay }), Jf = (e, t) => {
  const { type: r, effect: n, predicate: i } = iy(t);
  return Array.from(e.values()).find((a) => (typeof r == "string" ? a.type === r : a.predicate === i) && a.effect === n);
}, Du = (e) => {
  e.pending.forEach((t) => {
    t.abort(Mu);
  });
}, tP = (e, t) => () => {
  for (const r of t.keys()) Du(r);
  e.clear();
}, ed = (e, t, r) => {
  try {
    e(t, r);
  } catch (n) {
    setTimeout(() => {
      throw n;
    }, 0);
  }
}, oy = /* @__PURE__ */ Sn(/* @__PURE__ */ st(`${el}/add`), { withTypes: () => oy }), rP = /* @__PURE__ */ st(`${el}/removeAll`), ly = /* @__PURE__ */ Sn(/* @__PURE__ */ st(`${el}/remove`), { withTypes: () => ly }), nP = (...e) => {
  console.error(`${el}/error`, ...e);
}, Ri = (e = {}) => {
  const t = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), n = (v) => {
    const h = r.get(v) ?? 0;
    r.set(v, h + 1);
  }, i = (v) => {
    const h = r.get(v) ?? 1;
    h === 1 ? r.delete(v) : r.set(v, h - 1);
  }, { extra: a, onError: o = nP } = e;
  Fs(o, "onError");
  const l = (v) => (v.unsubscribe = () => t.delete(v.id), t.set(v.id, v), (h) => {
    v.unsubscribe(), h?.cancelActive && Du(v);
  }), u = (v) => l(Jf(t, v) ?? ay(v));
  Sn(u, { withTypes: () => u });
  const s = (v) => {
    const h = Jf(t, v);
    return h && (h.unsubscribe(), v.cancelActive && Du(h)), !!h;
  };
  Sn(s, { withTypes: () => s });
  const c = async (v, h, m, g) => {
    const p = new AbortController(), x = eP(u, p.signal), _ = [];
    try {
      v.pending.add(p), n(v), await Promise.resolve(v.effect(h, Sn({}, m, {
        getOriginalState: g,
        condition: (P, A) => x(P, A).then(Boolean),
        take: x,
        delay: ny(p.signal),
        pause: Ga(p.signal),
        extra: a,
        signal: p.signal,
        fork: J_(p.signal, _),
        unsubscribe: v.unsubscribe,
        subscribe: () => {
          t.set(v.id, v);
        },
        cancelActiveListeners: () => {
          v.pending.forEach((P, A, O) => {
            P !== p && (P.abort(Mu), O.delete(P));
          });
        },
        cancel: () => {
          p.abort(Mu), v.pending.delete(p);
        },
        throwIfCancelled: () => {
          qr(p.signal);
        }
      })));
    } catch (P) {
      P instanceof Jo || ed(o, P, { raisedBy: "effect" });
    } finally {
      await Promise.all(_), p.abort(Z_), i(v), v.pending.delete(p);
    }
  }, f = tP(t, r);
  return {
    middleware: (v) => (h) => (m) => {
      if (!$m(m)) return h(m);
      if (oy.match(m)) return u(m.payload);
      if (rP.match(m)) {
        f();
        return;
      }
      if (ly.match(m)) return s(m.payload);
      let g = v.getState();
      const p = () => {
        if (g === Qf) throw new Error(ut(23));
        return g;
      };
      let x;
      try {
        if (x = h(m), t.size > 0) {
          const _ = v.getState(), P = Array.from(t.values());
          for (const A of P) {
            let O = !1;
            try {
              O = A.predicate(m, _, g);
            } catch (j) {
              O = !1, ed(o, j, { raisedBy: "predicate" });
            }
            O && c(A, m, v, p);
          }
        }
      } finally {
        g = Qf;
      }
      return x;
    },
    startListening: u,
    stopListening: s,
    clearListeners: f
  };
};
function ut(e) {
  return `Minified Redux Toolkit error #${e}; visit https://redux-toolkit.js.org/Errors?code=${e} for the full message or use the non-minified dev environment for full errors. `;
}
var uy = Qe({
  name: "chartLayout",
  initialState: {
    layoutType: "horizontal",
    width: 0,
    height: 0,
    margin: {
      top: 5,
      right: 5,
      bottom: 5,
      left: 5
    },
    scale: 1
  },
  reducers: {
    setLayout(e, t) {
      e.layoutType = t.payload;
    },
    setChartSize(e, t) {
      e.width = t.payload.width, e.height = t.payload.height;
    },
    setMargin(e, t) {
      var r, n, i, a;
      e.margin.top = (r = t.payload.top) !== null && r !== void 0 ? r : 0, e.margin.right = (n = t.payload.right) !== null && n !== void 0 ? n : 0, e.margin.bottom = (i = t.payload.bottom) !== null && i !== void 0 ? i : 0, e.margin.left = (a = t.payload.left) !== null && a !== void 0 ? a : 0;
    },
    setScale(e, t) {
      e.scale = t.payload;
    }
  }
}), { setMargin: iP, setLayout: aP, setChartSize: oP, setScale: lP } = uy.actions, uP = uy.reducer;
function sy(e, t, r) {
  return Array.isArray(e) && e && t + r !== 0 ? e.slice(t, r + 1) : e;
}
function ae(e) {
  return Number.isFinite(e);
}
function qt(e) {
  return typeof e == "number" && e > 0 && Number.isFinite(e);
}
function td(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function xn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? td(Object(r), !0).forEach(function(n) {
      sP(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : td(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function sP(e, t, r) {
  return (t = cP(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function cP(e) {
  var t = fP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function fP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function se(e, t, r) {
  return pe(e) || pe(t) ? r : Ut(t) ? (0, Gr.default)(e, t, r) : typeof t == "function" ? t(e) : r;
}
var dP = (e, t, r) => {
  if (t && r) {
    var { width: n, height: i } = r, { align: a, verticalAlign: o, layout: l } = t;
    if ((l === "vertical" || l === "horizontal" && o === "middle") && a !== "center" && Z(e[a])) return xn(xn({}, e), {}, { [a]: e[a] + (n || 0) });
    if ((l === "horizontal" || l === "vertical" && a === "center") && o !== "middle" && Z(e[o])) return xn(xn({}, e), {}, { [o]: e[o] + (i || 0) });
  }
  return e;
}, wt = (e, t) => e === "horizontal" && t === "xAxis" || e === "vertical" && t === "yAxis" || e === "centric" && t === "angleAxis" || e === "radial" && t === "radiusAxis", cy = (e, t, r, n) => {
  if (n) return e.map((l) => l.coordinate);
  var i, a, o = e.map((l) => (l.coordinate === t && (i = !0), l.coordinate === r && (a = !0), l.coordinate));
  return i || o.push(t), a || o.push(r), o;
}, fy = (e, t, r) => {
  if (!e) return null;
  var { duplicateDomain: n, type: i, range: a, scale: o, realScaleType: l, isCategorical: u, categoricalDomain: s, tickCount: c, ticks: f, niceTicks: d, axisType: v } = e;
  if (!o) return null;
  var h = l === "scaleBand" && o.bandwidth ? o.bandwidth() / 2 : 2, m = (t || r) && i === "category" && o.bandwidth ? o.bandwidth() / h : 0;
  return m = v === "angleAxis" && a && a.length >= 2 ? ze(a[0] - a[1]) * 2 * m : m, t && (f || d) ? (f || d || []).map((g, p) => {
    var x = n ? n.indexOf(g) : g, _ = o.map(x);
    return ae(_) ? {
      coordinate: _ + m,
      value: g,
      offset: m,
      index: p
    } : null;
  }).filter(nt) : u && s ? s.map((g, p) => {
    var x = o.map(g);
    return ae(x) ? {
      coordinate: x + m,
      value: g,
      index: p,
      offset: m
    } : null;
  }).filter(nt) : o.ticks && !r && c != null ? o.ticks(c).map((g, p) => {
    var x = o.map(g);
    return ae(x) ? {
      coordinate: x + m,
      value: g,
      index: p,
      offset: m
    } : null;
  }).filter(nt) : o.domain().map((g, p) => {
    var x = o.map(g);
    return ae(x) ? {
      coordinate: x + m,
      value: n ? n[g] : g,
      index: p,
      offset: m
    } : null;
  }).filter(nt);
}, vP = (e, t) => {
  if (!t || t.length !== 2 || !Z(t[0]) || !Z(t[1])) return e;
  var r = Math.min(t[0], t[1]), n = Math.max(t[0], t[1]), i = [e[0], e[1]];
  return (!Z(e[0]) || e[0] < r) && (i[0] = r), (!Z(e[1]) || e[1] > n) && (i[1] = n), i[0] > n && (i[0] = n), i[1] < r && (i[1] = r), i;
}, hP = (e) => {
  var t, r = e.length;
  if (!(r <= 0)) {
    var n = (t = e[0]) === null || t === void 0 ? void 0 : t.length;
    if (!(n == null || n <= 0))
      for (var i = 0; i < n; ++i)
        for (var a = 0, o = 0, l = 0; l < r; ++l) {
          var u = e[l], s = u?.[i];
          if (s != null) {
            var c = s[1], f = s[0], d = Ct(c) ? f : c;
            d >= 0 ? (s[0] = a, a += d, s[1] = a) : (s[0] = o, o += d, s[1] = o);
          }
        }
  }
}, pP = (e) => {
  var t, r = e.length;
  if (!(r <= 0)) {
    var n = (t = e[0]) === null || t === void 0 ? void 0 : t.length;
    if (!(n == null || n <= 0))
      for (var i = 0; i < n; ++i)
        for (var a = 0, o = 0; o < r; ++o) {
          var l = e[o], u = l?.[i];
          if (u != null) {
            var s = Ct(u[1]) ? u[0] : u[1];
            s >= 0 ? (u[0] = a, a += s, u[1] = a) : (u[0] = 0, u[1] = 0);
          }
        }
  }
}, mP = {
  sign: hP,
  expand: Gw,
  none: Yr,
  silhouette: Xw,
  wiggle: Zw,
  positive: pP
}, yP = (e, t, r) => {
  var n, i = (n = mP[r]) !== null && n !== void 0 ? n : Yr, a = Yw().keys(t).value((o, l) => Number(se(o, l, 0))).order(Pu).offset(i)(e);
  return a.forEach((o, l) => {
    o.forEach((u, s) => {
      var c = se(e[s], t[l], 0);
      Array.isArray(c) && c.length === 2 && Z(c[0]) && Z(c[1]) && (u[0] = c[0], u[1] = c[1]);
    });
  }), a;
};
function dy(e) {
  return e == null ? void 0 : String(e);
}
function Xa(e) {
  var { axis: t, ticks: r, bandSize: n, entry: i, index: a, dataKey: o } = e;
  if (t.type === "category") {
    if (!t.allowDuplicatedCategory && t.dataKey && !pe(i[t.dataKey])) {
      var l = mm(r, "value", i[t.dataKey]);
      if (l) return l.coordinate + n / 2;
    }
    return r != null && r[a] ? r[a].coordinate + n / 2 : null;
  }
  var u = se(i, pe(o) ? t.dataKey : o), s = t.scale.map(u);
  return Z(s) ? s : null;
}
var rd = (e) => {
  var { axis: t, ticks: r, offset: n, bandSize: i, entry: a, index: o } = e;
  if (t.type === "category") return r[o] ? r[o].coordinate + n : null;
  var l = se(a, t.dataKey, t.scale.domain()[o]);
  if (pe(l)) return null;
  var u = t.scale.map(l);
  return Z(u) ? u - i / 2 + n : null;
}, gP = (e) => {
  var { numericAxis: t } = e, r = t.scale.domain();
  if (t.type === "number") {
    var n = Math.min(r[0], r[1]), i = Math.max(r[0], r[1]);
    return n <= 0 && i >= 0 ? 0 : i < 0 ? i : n;
  }
  return r[0];
}, bP = (e) => {
  var t = e.flat(2).filter(Z);
  return [Math.min(...t), Math.max(...t)];
}, wP = (e) => [e[0] === 1 / 0 ? 0 : e[0], e[1] === -1 / 0 ? 0 : e[1]], xP = (e, t, r) => {
  if (e != null)
    return wP(Object.keys(e).reduce((n, i) => {
      var a = e[i];
      if (!a) return n;
      var { stackedData: o } = a, l = o.reduce((u, s) => {
        var c = bP(sy(s, t, r));
        return !ae(c[0]) || !ae(c[1]) ? u : [Math.min(u[0], c[0]), Math.max(u[1], c[1])];
      }, [1 / 0, -1 / 0]);
      return [Math.min(l[0], n[0]), Math.max(l[1], n[1])];
    }, [1 / 0, -1 / 0]));
}, nd = /^dataMin[\s]*-[\s]*([0-9]+([.]{1}[0-9]+){0,1})$/, id = /^dataMax[\s]*\+[\s]*([0-9]+([.]{1}[0-9]+){0,1})$/, Ht = (e, t, r) => {
  if (e && e.scale && e.scale.bandwidth) {
    var n = e.scale.bandwidth();
    if (!r || n > 0) return n;
  }
  if (e && t && t.length >= 2) {
    for (var i = (0, qo.default)(t, (c) => c.coordinate), a = 1 / 0, o = 1, l = i.length; o < l; o++) {
      var u = i[o], s = i[o - 1];
      a = Math.min((u?.coordinate || 0) - (s?.coordinate || 0), a);
    }
    return a === 1 / 0 ? 0 : a;
  }
  return r ? void 0 : 0;
};
function ad(e) {
  var { tooltipEntrySettings: t, dataKey: r, payload: n, value: i, name: a } = e;
  return xn(xn({}, t), {}, {
    dataKey: r,
    payload: n,
    value: i,
    name: a
  });
}
function Xt(e, t) {
  if (e) return String(e);
  if (typeof t == "string") return t;
}
var _P = (e, t) => {
  if (t === "horizontal") return e.relativeX;
  if (t === "vertical") return e.relativeY;
}, PP = (e, t) => t === "centric" ? e.angle : e.radius, dr = (e) => e.layout.width, vr = (e) => e.layout.height, OP = (e) => e.layout.scale, vy = (e) => e.layout.margin, tl = C((e) => e.cartesianAxis.xAxis, (e) => Object.values(e)), rl = C((e) => e.cartesianAxis.yAxis, (e) => Object.values(e)), hy = "data-recharts-item-index", AP = "data-recharts-item-id";
function od(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function ma(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? od(Object(r), !0).forEach(function(n) {
      SP(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : od(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function SP(e, t, r) {
  return (t = EP(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function EP(e) {
  var t = kP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function kP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var jP = (e) => e.brush.height;
function IP(e) {
  return rl(e).reduce((t, r) => r.orientation === "left" && !r.mirror && !r.hide ? t + (typeof r.width == "number" ? r.width : 60) : t, 0);
}
function CP(e) {
  return rl(e).reduce((t, r) => r.orientation === "right" && !r.mirror && !r.hide ? t + (typeof r.width == "number" ? r.width : 60) : t, 0);
}
function TP(e) {
  return tl(e).reduce((t, r) => r.orientation === "top" && !r.mirror && !r.hide ? t + r.height : t, 0);
}
function MP(e) {
  return tl(e).reduce((t, r) => r.orientation === "bottom" && !r.mirror && !r.hide ? t + r.height : t, 0);
}
var Ne = C([
  dr,
  vr,
  vy,
  jP,
  IP,
  CP,
  TP,
  MP,
  Tm,
  u_
], (e, t, r, n, i, a, o, l, u, s) => {
  var c = {
    left: (r.left || 0) + i,
    right: (r.right || 0) + a
  }, f = ma(ma({}, {
    top: (r.top || 0) + o,
    bottom: (r.bottom || 0) + l
  }), c), d = f.bottom;
  f.bottom += n, f = dP(f, u, s);
  var v = e - f.left - f.right, h = t - f.top - f.bottom;
  return ma(ma({ brushBottom: d }, f), {}, {
    width: Math.max(v, 0),
    height: Math.max(h, 0)
  });
}), DP = C(Ne, (e) => ({
  x: e.left,
  y: e.top,
  width: e.width,
  height: e.height
})), Ks = C(dr, vr, (e, t) => ({
  x: 0,
  y: 0,
  width: e,
  height: t
})), NP = /* @__PURE__ */ at(null), Ce = () => dt(NP) != null, nl = (e) => e.brush, il = C([
  nl,
  Ne,
  vy
], (e, t, r) => ({
  height: e.height,
  x: Z(e.x) ? e.x : t.left,
  y: Z(e.y) ? e.y : t.top + t.height + t.brushBottom - (r?.bottom || 0),
  width: Z(e.width) ? e.width : t.width
})), $P = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n, { signal: i, edges: a } = {}) {
    let o, l = null;
    const u = a != null && a.includes("leading"), s = a == null || a.includes("trailing"), c = () => {
      l !== null && (r.apply(o, l), o = void 0, l = null);
    }, f = () => {
      s && c(), m();
    };
    let d = null;
    const v = () => {
      d != null && clearTimeout(d), d = setTimeout(() => {
        d = null, f();
      }, n);
    }, h = () => {
      d !== null && (clearTimeout(d), d = null);
    }, m = () => {
      h(), o = void 0, l = null;
    }, g = () => {
      c();
    }, p = function(...x) {
      if (i?.aborted) return;
      o = this, l = x;
      const _ = d == null;
      v(), u && _ && c();
    };
    return p.schedule = v, p.cancel = m, p.flush = g, i?.addEventListener("abort", m, { once: !0 }), p;
  }
  e.debounce = t;
})), LP = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = $P();
  function r(n, i = 0, a = {}) {
    typeof a != "object" && (a = {});
    const { leading: o = !1, trailing: l = !0, maxWait: u } = a, s = Array(2);
    o && (s[0] = "leading"), l && (s[1] = "trailing");
    let c, f = null;
    const d = t.debounce(function(...m) {
      c = n.apply(this, m), f = null;
    }, i, { edges: s }), v = function(...m) {
      return u != null && (f === null && (f = Date.now()), Date.now() - f >= u) ? (c = n.apply(this, m), f = Date.now(), d.cancel(), d.schedule(), c) : (d.apply(this, m), c);
    }, h = () => (d.flush(), c);
    return v.cancel = d.cancel, v.flush = h, v;
  }
  e.debounce = r;
})), RP = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = LP();
  function r(n, i = 0, a = {}) {
    const { leading: o = !0, trailing: l = !0 } = a;
    return t.debounce(n, i, {
      leading: o,
      maxWait: i,
      trailing: l
    });
  }
  e.throttle = r;
})), BP = /* @__PURE__ */ J(((e, t) => {
  t.exports = RP().throttle;
})), zP = /* @__PURE__ */ Mt(BP()), FP = !0, Za = function(t, r) {
  for (var n = arguments.length, i = new Array(n > 2 ? n - 2 : 0), a = 2; a < n; a++) i[a - 2] = arguments[a];
  if (FP && typeof console < "u" && console.warn && (r === void 0 && console.warn("LogUtils requires an error message argument"), !t))
    if (r === void 0) console.warn("Minified exception occurred; use the non-minified dev environment for the full error message and additional helpful warnings.");
    else {
      var o = 0;
      console.warn(r.replace(/%s/g, () => i[o++]));
    }
}, zt = {
  width: "100%",
  height: "100%",
  debounce: 0,
  minWidth: 0,
  initialDimension: {
    width: -1,
    height: -1
  }
}, py = (e, t, r) => {
  var { width: n = zt.width, height: i = zt.height, aspect: a, maxHeight: o } = r, l = Xr(n) ? e : Number(n), u = Xr(i) ? t : Number(i);
  return a && a > 0 && (l ? u = l / a : u && (l = u * a), o && u != null && u > o && (u = o)), {
    calculatedWidth: l,
    calculatedHeight: u
  };
}, KP = {
  width: 0,
  height: 0,
  overflow: "visible"
}, WP = {
  width: 0,
  overflowX: "visible"
}, UP = {
  height: 0,
  overflowY: "visible"
}, qP = {}, HP = (e) => {
  var { width: t, height: r } = e, n = Xr(t), i = Xr(r);
  return n && i ? KP : n ? WP : i ? UP : qP;
};
function VP(e) {
  var { width: t, height: r, aspect: n } = e, i = t, a = r;
  return i === void 0 && a === void 0 ? (i = zt.width, a = zt.height) : i === void 0 ? i = n && n > 0 ? void 0 : zt.width : a === void 0 && (a = n && n > 0 ? void 0 : zt.height), {
    width: i,
    height: a
  };
}
function Nu() {
  return Nu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Nu.apply(null, arguments);
}
function ld(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function ud(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ld(Object(r), !0).forEach(function(n) {
      YP(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ld(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function YP(e, t, r) {
  return (t = GP(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function GP(e) {
  var t = XP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function XP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var my = /* @__PURE__ */ at(zt.initialDimension);
function ZP(e) {
  return qt(e.width) && qt(e.height);
}
function yy(e) {
  var { children: t, width: r, height: n } = e, i = Ze(() => ({
    width: r,
    height: n
  }), [r, n]);
  return ZP(i) ? /* @__PURE__ */ y.createElement(my.Provider, { value: i }, t) : null;
}
var Ws = () => dt(my), QP = /* @__PURE__ */ je((e, t) => {
  var { aspect: r, initialDimension: n = zt.initialDimension, width: i, height: a, minWidth: o = zt.minWidth, minHeight: l, maxHeight: u, children: s, debounce: c = zt.debounce, id: f, className: d, onResize: v, style: h = {} } = e, m = re(null), g = re();
  g.current = v, qp(t, () => m.current);
  var [p, x] = ke({
    containerWidth: n.width,
    containerHeight: n.height
  }), _ = ce((T, M) => {
    x((F) => {
      var D = Math.round(T), L = Math.round(M);
      return F.containerWidth === D && F.containerHeight === L ? F : {
        containerWidth: D,
        containerHeight: L
      };
    });
  }, []);
  xe(() => {
    if (m.current == null || typeof ResizeObserver > "u") return Dt;
    var T = (L) => {
      var $, W = L[0];
      if (W != null) {
        var { width: N, height: U } = W.contentRect;
        _(N, U), ($ = g.current) === null || $ === void 0 || $.call(g, N, U);
      }
    };
    c > 0 && (T = (0, zP.default)(T, c, {
      trailing: !0,
      leading: !1
    }));
    var M = new ResizeObserver(T), { width: F, height: D } = m.current.getBoundingClientRect();
    return _(F, D), M.observe(m.current), () => {
      M.disconnect();
    };
  }, [_, c]);
  var { containerWidth: P, containerHeight: A } = p;
  Za(!r || r > 0, "The aspect(%s) must be greater than zero.", r);
  var { calculatedWidth: O, calculatedHeight: j } = py(P, A, {
    width: i,
    height: a,
    aspect: r,
    maxHeight: u
  });
  return Za(O != null && O > 0 || j != null && j > 0, `The width(%s) and height(%s) of chart should be greater than 0,
       please check the style of container, or the props width(%s) and height(%s),
       or add a minWidth(%s) or minHeight(%s) or use aspect(%s) to control the
       height and width.`, O, j, i, a, o, l, r), /* @__PURE__ */ y.createElement("div", {
    id: f ? "".concat(f) : void 0,
    className: ie("recharts-responsive-container", d),
    style: ud(ud({}, h), {}, {
      width: i,
      height: a,
      minWidth: o,
      minHeight: l,
      maxHeight: u
    }),
    ref: m
  }, /* @__PURE__ */ y.createElement("div", { style: HP({
    width: i,
    height: a
  }) }, /* @__PURE__ */ y.createElement(yy, {
    width: O,
    height: j
  }, s)));
}), Q4 = /* @__PURE__ */ je((e, t) => {
  var r = Ws();
  if (qt(r.width) && qt(r.height)) return e.children;
  var { width: n, height: i } = VP({
    width: e.width,
    height: e.height,
    aspect: e.aspect
  }), { calculatedWidth: a, calculatedHeight: o } = py(void 0, void 0, {
    width: n,
    height: i,
    aspect: e.aspect,
    maxHeight: e.maxHeight
  });
  return Z(a) && Z(o) ? /* @__PURE__ */ y.createElement(yy, {
    width: a,
    height: o
  }, e.children) : /* @__PURE__ */ y.createElement(QP, Nu({}, e, {
    width: n,
    height: i,
    ref: t
  }));
});
function Us(e) {
  if (e)
    return {
      x: e.x,
      y: e.y,
      upperWidth: "upperWidth" in e ? e.upperWidth : e.width,
      lowerWidth: "lowerWidth" in e ? e.lowerWidth : e.width,
      width: e.width,
      height: e.height
    };
}
var al = () => {
  var e, t = Ce(), r = G(DP), n = G(il), i = (e = G(nl)) === null || e === void 0 ? void 0 : e.padding;
  return !t || !n || !i ? r : {
    width: n.width - i.left - i.right,
    height: n.height - i.top - i.bottom,
    x: i.left,
    y: i.top
  };
}, JP = {
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
  width: 0,
  height: 0,
  brushBottom: 0
}, gy = () => {
  var e;
  return (e = G(Ne)) !== null && e !== void 0 ? e : JP;
}, qs = () => G(dr), Hs = () => G(vr), eO = () => G((e) => e.layout.margin), oe = (e) => e.layout.layoutType, Cr = () => G(oe), Vs = () => {
  var e = Cr();
  if (e === "horizontal" || e === "vertical") return e;
}, Ys = (e) => {
  var t = e.layout.layoutType;
  if (t === "centric" || t === "radial") return t;
}, by = () => G(Ys), tO = () => Cr() !== void 0, Bi = (e) => {
  var t = he(), r = Ce(), { width: n, height: i } = e, a = Ws(), o = n, l = i;
  return a && (o = a.width > 0 ? a.width : n, l = a.height > 0 ? a.height : i), xe(() => {
    !r && qt(o) && qt(l) && t(oP({
      width: o,
      height: l
    }));
  }, [
    t,
    r,
    o,
    l
  ]), null;
}, wy = /* @__PURE__ */ Symbol.for("immer-nothing"), sd = /* @__PURE__ */ Symbol.for("immer-draftable"), ct = /* @__PURE__ */ Symbol.for("immer-state");
function Et(e, ...t) {
  throw new Error(`[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`);
}
var Pi = Object.getPrototypeOf;
function Mn(e) {
  return !!e && !!e[ct];
}
function Qr(e) {
  return e ? xy(e) || Array.isArray(e) || !!e[sd] || !!e.constructor?.[sd] || zi(e) || ll(e) : !1;
}
var rO = Object.prototype.constructor.toString(), cd = /* @__PURE__ */ new WeakMap();
function xy(e) {
  if (!e || typeof e != "object") return !1;
  const t = Object.getPrototypeOf(e);
  if (t === null || t === Object.prototype) return !0;
  const r = Object.hasOwnProperty.call(t, "constructor") && t.constructor;
  if (r === Object) return !0;
  if (typeof r != "function") return !1;
  let n = cd.get(r);
  return n === void 0 && (n = Function.toString.call(r), cd.set(r, n)), n === rO;
}
function Qa(e, t, r = !0) {
  ol(e) === 0 ? (r ? Reflect.ownKeys(e) : Object.keys(e)).forEach((n) => {
    t(n, e[n], e);
  }) : e.forEach((n, i) => t(i, n, e));
}
function ol(e) {
  const t = e[ct];
  return t ? t.type_ : Array.isArray(e) ? 1 : zi(e) ? 2 : ll(e) ? 3 : 0;
}
function $u(e, t) {
  return ol(e) === 2 ? e.has(t) : Object.prototype.hasOwnProperty.call(e, t);
}
function _y(e, t, r) {
  const n = ol(e);
  n === 2 ? e.set(t, r) : n === 3 ? e.add(r) : e[t] = r;
}
function nO(e, t) {
  return e === t ? e !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
function zi(e) {
  return e instanceof Map;
}
function ll(e) {
  return e instanceof Set;
}
function Br(e) {
  return e.copy_ || e.base_;
}
function Lu(e, t) {
  if (zi(e)) return new Map(e);
  if (ll(e)) return new Set(e);
  if (Array.isArray(e)) return Array.prototype.slice.call(e);
  const r = xy(e);
  if (t === !0 || t === "class_only" && !r) {
    const n = Object.getOwnPropertyDescriptors(e);
    delete n[ct];
    let i = Reflect.ownKeys(n);
    for (let a = 0; a < i.length; a++) {
      const o = i[a], l = n[o];
      l.writable === !1 && (l.writable = !0, l.configurable = !0), (l.get || l.set) && (n[o] = {
        configurable: !0,
        writable: !0,
        enumerable: l.enumerable,
        value: e[o]
      });
    }
    return Object.create(Pi(e), n);
  } else {
    const n = Pi(e);
    return n !== null && r ? { ...e } : Object.assign(Object.create(n), e);
  }
}
function Gs(e, t = !1) {
  return ul(e) || Mn(e) || !Qr(e) || (ol(e) > 1 && Object.defineProperties(e, {
    set: ya,
    add: ya,
    clear: ya,
    delete: ya
  }), Object.freeze(e), t && Object.values(e).forEach((r) => Gs(r, !0))), e;
}
function iO() {
  Et(2);
}
var ya = { value: iO };
function ul(e) {
  return e === null || typeof e != "object" ? !0 : Object.isFrozen(e);
}
var aO = {};
function Jr(e) {
  const t = aO[e];
  return t || Et(0, e), t;
}
var Oi;
function Py() {
  return Oi;
}
function oO(e, t) {
  return {
    drafts_: [],
    parent_: e,
    immer_: t,
    canAutoFreeze_: !0,
    unfinalizedDrafts_: 0
  };
}
function fd(e, t) {
  t && (Jr("Patches"), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function Ru(e) {
  Bu(e), e.drafts_.forEach(lO), e.drafts_ = null;
}
function Bu(e) {
  e === Oi && (Oi = e.parent_);
}
function dd(e) {
  return Oi = oO(Oi, e);
}
function lO(e) {
  const t = e[ct];
  t.type_ === 0 || t.type_ === 1 ? t.revoke_() : t.revoked_ = !0;
}
function vd(e, t) {
  t.unfinalizedDrafts_ = t.drafts_.length;
  const r = t.drafts_[0];
  return e !== void 0 && e !== r ? (r[ct].modified_ && (Ru(t), Et(4)), Qr(e) && (e = Ja(t, e), t.parent_ || eo(t, e)), t.patches_ && Jr("Patches").generateReplacementPatches_(r[ct].base_, e, t.patches_, t.inversePatches_)) : e = Ja(t, r, []), Ru(t), t.patches_ && t.patchListener_(t.patches_, t.inversePatches_), e !== wy ? e : void 0;
}
function Ja(e, t, r) {
  if (ul(t)) return t;
  const n = e.immer_.shouldUseStrictIteration(), i = t[ct];
  if (!i)
    return Qa(t, (a, o) => hd(e, i, t, a, o, r), n), t;
  if (i.scope_ !== e) return t;
  if (!i.modified_)
    return eo(e, i.base_, !0), i.base_;
  if (!i.finalized_) {
    i.finalized_ = !0, i.scope_.unfinalizedDrafts_--;
    const a = i.copy_;
    let o = a, l = !1;
    i.type_ === 3 && (o = new Set(a), a.clear(), l = !0), Qa(o, (u, s) => hd(e, i, a, u, s, r, l), n), eo(e, a, !1), r && e.patches_ && Jr("Patches").generatePatches_(i, r, e.patches_, e.inversePatches_);
  }
  return i.copy_;
}
function hd(e, t, r, n, i, a, o) {
  if (i == null || typeof i != "object" && !o) return;
  const l = ul(i);
  if (!(l && !o)) {
    if (Mn(i)) {
      const u = Ja(e, i, a && t && t.type_ !== 3 && !$u(t.assigned_, n) ? a.concat(n) : void 0);
      if (_y(r, n, u), Mn(u)) e.canAutoFreeze_ = !1;
      else return;
    } else o && r.add(i);
    if (Qr(i) && !l) {
      if (!e.immer_.autoFreeze_ && e.unfinalizedDrafts_ < 1 || t && t.base_ && t.base_[n] === i && l) return;
      Ja(e, i), (!t || !t.scope_.parent_) && typeof n != "symbol" && (zi(r) ? r.has(n) : Object.prototype.propertyIsEnumerable.call(r, n)) && eo(e, i);
    }
  }
}
function eo(e, t, r = !1) {
  !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_ && Gs(t, r);
}
function uO(e, t) {
  const r = Array.isArray(e), n = {
    type_: r ? 1 : 0,
    scope_: t ? t.scope_ : Py(),
    modified_: !1,
    finalized_: !1,
    assigned_: {},
    parent_: t,
    base_: e,
    draft_: null,
    copy_: null,
    revoke_: null,
    isManual_: !1
  };
  let i = n, a = Xs;
  r && (i = [n], a = Ai);
  const { revoke: o, proxy: l } = Proxy.revocable(i, a);
  return n.draft_ = l, n.revoke_ = o, l;
}
var Xs = {
  get(e, t) {
    if (t === ct) return e;
    const r = Br(e);
    if (!$u(r, t)) return sO(e, r, t);
    const n = r[t];
    return e.finalized_ || !Qr(n) ? n : n === Hl(e.base_, t) ? (Vl(e), e.copy_[t] = Fu(n, e)) : n;
  },
  has(e, t) {
    return t in Br(e);
  },
  ownKeys(e) {
    return Reflect.ownKeys(Br(e));
  },
  set(e, t, r) {
    const n = Oy(Br(e), t);
    if (n?.set)
      return n.set.call(e.draft_, r), !0;
    if (!e.modified_) {
      const i = Hl(Br(e), t), a = i?.[ct];
      if (a && a.base_ === r)
        return e.copy_[t] = r, e.assigned_[t] = !1, !0;
      if (nO(r, i) && (r !== void 0 || $u(e.base_, t))) return !0;
      Vl(e), zu(e);
    }
    return e.copy_[t] === r && (r !== void 0 || t in e.copy_) || Number.isNaN(r) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = r, e.assigned_[t] = !0), !0;
  },
  deleteProperty(e, t) {
    return Hl(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_[t] = !1, Vl(e), zu(e)) : delete e.assigned_[t], e.copy_ && delete e.copy_[t], !0;
  },
  getOwnPropertyDescriptor(e, t) {
    const r = Br(e), n = Reflect.getOwnPropertyDescriptor(r, t);
    return n && {
      writable: !0,
      configurable: e.type_ !== 1 || t !== "length",
      enumerable: n.enumerable,
      value: r[t]
    };
  },
  defineProperty() {
    Et(11);
  },
  getPrototypeOf(e) {
    return Pi(e.base_);
  },
  setPrototypeOf() {
    Et(12);
  }
}, Ai = {};
Qa(Xs, (e, t) => {
  Ai[e] = function() {
    return arguments[0] = arguments[0][0], t.apply(this, arguments);
  };
});
Ai.deleteProperty = function(e, t) {
  return Ai.set.call(this, e, t, void 0);
};
Ai.set = function(e, t, r) {
  return Xs.set.call(this, e[0], t, r, e[0]);
};
function Hl(e, t) {
  const r = e[ct];
  return (r ? Br(r) : e)[t];
}
function sO(e, t, r) {
  const n = Oy(t, r);
  return n ? "value" in n ? n.value : n.get?.call(e.draft_) : void 0;
}
function Oy(e, t) {
  if (!(t in e)) return;
  let r = Pi(e);
  for (; r; ) {
    const n = Object.getOwnPropertyDescriptor(r, t);
    if (n) return n;
    r = Pi(r);
  }
}
function zu(e) {
  e.modified_ || (e.modified_ = !0, e.parent_ && zu(e.parent_));
}
function Vl(e) {
  e.copy_ || (e.copy_ = Lu(e.base_, e.scope_.immer_.useStrictShallowCopy_));
}
var cO = class {
  constructor(e) {
    this.autoFreeze_ = !0, this.useStrictShallowCopy_ = !1, this.useStrictIteration_ = !0, this.produce = (t, r, n) => {
      if (typeof t == "function" && typeof r != "function") {
        const a = r;
        r = t;
        const o = this;
        return function(u = a, ...s) {
          return o.produce(u, (c) => r.call(this, c, ...s));
        };
      }
      typeof r != "function" && Et(6), n !== void 0 && typeof n != "function" && Et(7);
      let i;
      if (Qr(t)) {
        const a = dd(this), o = Fu(t, void 0);
        let l = !0;
        try {
          i = r(o), l = !1;
        } finally {
          l ? Ru(a) : Bu(a);
        }
        return fd(a, n), vd(i, a);
      } else if (!t || typeof t != "object") {
        if (i = r(t), i === void 0 && (i = t), i === wy && (i = void 0), this.autoFreeze_ && Gs(i, !0), n) {
          const a = [], o = [];
          Jr("Patches").generateReplacementPatches_(t, i, a, o), n(a, o);
        }
        return i;
      } else Et(1, t);
    }, this.produceWithPatches = (t, r) => {
      if (typeof t == "function") return (a, ...o) => this.produceWithPatches(a, (l) => t(l, ...o));
      let n, i;
      return [
        this.produce(t, r, (a, o) => {
          n = a, i = o;
        }),
        n,
        i
      ];
    }, typeof e?.autoFreeze == "boolean" && this.setAutoFreeze(e.autoFreeze), typeof e?.useStrictShallowCopy == "boolean" && this.setUseStrictShallowCopy(e.useStrictShallowCopy), typeof e?.useStrictIteration == "boolean" && this.setUseStrictIteration(e.useStrictIteration);
  }
  createDraft(e) {
    Qr(e) || Et(8), Mn(e) && (e = fO(e));
    const t = dd(this), r = Fu(e, void 0);
    return r[ct].isManual_ = !0, Bu(t), r;
  }
  finishDraft(e, t) {
    const r = e && e[ct];
    (!r || !r.isManual_) && Et(9);
    const { scope_: n } = r;
    return fd(n, t), vd(void 0, n);
  }
  setAutoFreeze(e) {
    this.autoFreeze_ = e;
  }
  setUseStrictShallowCopy(e) {
    this.useStrictShallowCopy_ = e;
  }
  setUseStrictIteration(e) {
    this.useStrictIteration_ = e;
  }
  shouldUseStrictIteration() {
    return this.useStrictIteration_;
  }
  applyPatches(e, t) {
    let r;
    for (r = t.length - 1; r >= 0; r--) {
      const i = t[r];
      if (i.path.length === 0 && i.op === "replace") {
        e = i.value;
        break;
      }
    }
    r > -1 && (t = t.slice(r + 1));
    const n = Jr("Patches").applyPatches_;
    return Mn(e) ? n(e, t) : this.produce(e, (i) => n(i, t));
  }
};
function Fu(e, t) {
  const r = zi(e) ? Jr("MapSet").proxyMap_(e, t) : ll(e) ? Jr("MapSet").proxySet_(e, t) : uO(e, t);
  return (t ? t.scope_ : Py()).drafts_.push(r), r;
}
function fO(e) {
  return Mn(e) || Et(10, e), Ay(e);
}
function Ay(e) {
  if (!Qr(e) || ul(e)) return e;
  const t = e[ct];
  let r, n = !0;
  if (t) {
    if (!t.modified_) return t.base_;
    t.finalized_ = !0, r = Lu(e, t.scope_.immer_.useStrictShallowCopy_), n = t.scope_.immer_.shouldUseStrictIteration();
  } else r = Lu(e, !0);
  return Qa(r, (i, a) => {
    _y(r, i, Ay(a));
  }, n), t && (t.finalized_ = !1), r;
}
var dO = new cO(), J4 = dO.produce;
var Sy = Qe({
  name: "legend",
  initialState: {
    settings: {
      layout: "horizontal",
      align: "center",
      verticalAlign: "middle",
      itemSorter: "value"
    },
    size: {
      width: 0,
      height: 0
    },
    payload: []
  },
  reducers: {
    setLegendSize(e, t) {
      e.size.width = t.payload.width, e.size.height = t.payload.height;
    },
    setLegendSettings(e, t) {
      e.settings.align = t.payload.align, e.settings.layout = t.payload.layout, e.settings.verticalAlign = t.payload.verticalAlign, e.settings.itemSorter = t.payload.itemSorter;
    },
    addLegendPayload: {
      reducer(e, t) {
        e.payload.push(t.payload);
      },
      prepare: be()
    },
    replaceLegendPayload: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = gt(e).payload.indexOf(r);
        i > -1 && (e.payload[i] = n);
      },
      prepare: be()
    },
    removeLegendPayload: {
      reducer(e, t) {
        var r = gt(e).payload.indexOf(t.payload);
        r > -1 && e.payload.splice(r, 1);
      },
      prepare: be()
    }
  }
}), { setLegendSize: pd, setLegendSettings: vO, addLegendPayload: Ey, replaceLegendPayload: ky, removeLegendPayload: jy } = Sy.actions, hO = Sy.reducer;
function pO(e) {
  e();
}
function mO() {
  let e = null, t = null;
  return {
    clear() {
      e = null, t = null;
    },
    notify() {
      pO(() => {
        let r = e;
        for (; r; )
          r.callback(), r = r.next;
      });
    },
    get() {
      const r = [];
      let n = e;
      for (; n; )
        r.push(n), n = n.next;
      return r;
    },
    subscribe(r) {
      let n = !0;
      const i = t = {
        callback: r,
        next: null,
        prev: t
      };
      return i.prev ? i.prev.next = i : e = i, function() {
        !n || e === null || (n = !1, i.next ? i.next.prev = i.prev : t = i.prev, i.prev ? i.prev.next = i.next : e = i.next);
      };
    }
  };
}
var md = {
  notify() {
  },
  get: () => []
};
function yO(e, t) {
  let r, n = md, i = 0, a = !1;
  function o(m) {
    c();
    const g = n.subscribe(m);
    let p = !1;
    return () => {
      p || (p = !0, g(), f());
    };
  }
  function l() {
    n.notify();
  }
  function u() {
    h.onStateChange && h.onStateChange();
  }
  function s() {
    return a;
  }
  function c() {
    i++, r || (r = t ? t.addNestedSub(u) : e.subscribe(u), n = mO());
  }
  function f() {
    i--, r && i === 0 && (r(), r = void 0, n.clear(), n = md);
  }
  function d() {
    a || (a = !0, c());
  }
  function v() {
    a && (a = !1, f());
  }
  const h = {
    addNestedSub: o,
    notifyNestedSubs: l,
    handleChangeWrapper: u,
    isSubscribed: s,
    trySubscribe: d,
    tryUnsubscribe: v,
    getListeners: () => n
  };
  return h;
}
var gO = () => typeof window < "u" && typeof window.document < "u" && typeof window.document.createElement < "u", bO = /* @__PURE__ */ gO(), wO = () => typeof navigator < "u" && navigator.product === "ReactNative", xO = /* @__PURE__ */ wO(), _O = () => bO || xO ? y.useLayoutEffect : y.useEffect, PO = /* @__PURE__ */ _O();
function yd(e, t) {
  return e === t ? e !== 0 || t !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
function OO(e, t) {
  if (yd(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  const r = Object.keys(e), n = Object.keys(t);
  if (r.length !== n.length) return !1;
  for (let i = 0; i < r.length; i++) if (!Object.prototype.hasOwnProperty.call(t, r[i]) || !yd(e[r[i]], t[r[i]])) return !1;
  return !0;
}
var AO = /* @__PURE__ */ Symbol.for("react-redux-context"), SO = typeof globalThis < "u" ? globalThis : {};
function EO() {
  if (!y.createContext) return {};
  const e = SO[AO] ??= /* @__PURE__ */ new Map();
  let t = e.get(y.createContext);
  return t || (t = y.createContext(null), e.set(y.createContext, t)), t;
}
var kO = /* @__PURE__ */ EO();
function jO(e) {
  const { children: t, context: r, serverState: n, store: i } = e, a = y.useMemo(() => ({
    store: i,
    subscription: yO(i),
    getServerState: n ? () => n : void 0
  }), [i, n]), o = y.useMemo(() => i.getState(), [i]);
  PO(() => {
    const { subscription: u } = a;
    return u.onStateChange = u.notifyNestedSubs, u.trySubscribe(), o !== i.getState() && u.notifyNestedSubs(), () => {
      u.tryUnsubscribe(), u.onStateChange = void 0;
    };
  }, [a, o]);
  const l = r || kO;
  return /* @__PURE__ */ y.createElement(l.Provider, { value: a }, t);
}
var IO = jO, CO = /* @__PURE__ */ new Set([
  "axisLine",
  "tickLine",
  "activeBar",
  "activeDot",
  "activeLabel",
  "activeShape",
  "allowEscapeViewBox",
  "background",
  "cursor",
  "dot",
  "label",
  "line",
  "margin",
  "padding",
  "position",
  "shape",
  "style",
  "tick",
  "wrapperStyle",
  "radius",
  "throttledEvents"
]);
function TO(e, t) {
  return e == null && t == null ? !0 : typeof e == "number" && typeof t == "number" ? e === t || e !== e && t !== t : e === t;
}
function an(e, t) {
  for (var r of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)])) if (CO.has(r)) {
    if (e[r] == null && t[r] == null) continue;
    if (!OO(e[r], t[r])) return !1;
  } else if (!TO(e[r], t[r])) return !1;
  return !0;
}
var MO = ["contextPayload"];
function Ku() {
  return Ku = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ku.apply(null, arguments);
}
function gd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Dn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? gd(Object(r), !0).forEach(function(n) {
      DO(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : gd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function DO(e, t, r) {
  return (t = NO(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function NO(e) {
  var t = $O(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function $O(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function LO(e, t) {
  if (e == null) return {};
  var r, n, i = RO(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function RO(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function BO(e) {
  return e.value;
}
function zO(e) {
  var { contextPayload: t } = e, r = LO(e, MO), n = km(t, e.payloadUniqBy, BO), i = Dn(Dn({}, r), {}, { payload: n });
  return /* @__PURE__ */ y.isValidElement(e.content) ? /* @__PURE__ */ y.cloneElement(e.content, i) : typeof e.content == "function" ? /* @__PURE__ */ y.createElement(e.content, i) : /* @__PURE__ */ y.createElement(Ax, i);
}
function FO(e, t, r, n, i, a) {
  var { layout: o, align: l, verticalAlign: u } = t, s, c;
  return (!e || (e.left === void 0 || e.left === null) && (e.right === void 0 || e.right === null)) && (l === "center" && o === "vertical" ? s = { left: ((n || 0) - a.width) / 2 } : s = l === "right" ? { right: r && r.right || 0 } : { left: r && r.left || 0 }), (!e || (e.top === void 0 || e.top === null) && (e.bottom === void 0 || e.bottom === null)) && (u === "middle" ? c = { top: ((i || 0) - a.height) / 2 } : c = u === "bottom" ? { bottom: r && r.bottom || 0 } : { top: r && r.top || 0 }), Dn(Dn({}, s), c);
}
function KO(e) {
  var t = he();
  return xe(() => {
    t(vO(e));
  }, [t, e]), null;
}
function WO(e) {
  var t = he();
  return xe(() => (t(pd(e)), () => {
    t(pd({
      width: 0,
      height: 0
    }));
  }), [t, e]), null;
}
function UO(e, t, r, n) {
  return e === "vertical" && t != null ? { height: t } : e === "horizontal" ? { width: r || n } : null;
}
var qO = {
  align: "center",
  iconSize: 14,
  inactiveColor: "#ccc",
  itemSorter: "value",
  layout: "horizontal",
  verticalAlign: "bottom"
};
function HO(e) {
  var t = ge(e, qO), r = f_(), n = uw(), i = eO(), { width: a, height: o, wrapperStyle: l, portal: u } = t, [s, c] = Mm([r]), f = qs(), d = Hs();
  if (f == null || d == null) return null;
  var v = f - (i?.left || 0) - (i?.right || 0), h = UO(t.layout, o, a, v), m = u ? l : Dn(Dn({
    position: "absolute",
    width: h?.width || a || "auto",
    height: h?.height || o || "auto"
  }, FO(l, t, i, f, d, s)), l), g = u ?? n;
  return g == null || r == null ? null : /* @__PURE__ */ bs(/* @__PURE__ */ y.createElement("div", {
    className: "recharts-legend-wrapper",
    style: m,
    ref: c
  }, /* @__PURE__ */ y.createElement(KO, {
    layout: t.layout,
    align: t.align,
    verticalAlign: t.verticalAlign,
    itemSorter: t.itemSorter
  }), !u && /* @__PURE__ */ y.createElement(WO, {
    width: s.width,
    height: s.height
  }), /* @__PURE__ */ y.createElement(zO, Ku({}, t, h, {
    margin: i,
    chartWidth: f,
    chartHeight: d,
    contextPayload: r
  }))), g);
}
var VO = /* @__PURE__ */ y.memo(HO, an);
VO.displayName = "Legend";
function Wu() {
  return Wu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Wu.apply(null, arguments);
}
function bd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function ei(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? bd(Object(r), !0).forEach(function(n) {
      YO(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : bd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function YO(e, t, r) {
  return (t = GO(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function GO(e) {
  var t = XO(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function XO(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function ZO(e) {
  return Array.isArray(e) && Ut(e[0]) && Ut(e[1]) ? e.join(" ~ ") : e;
}
var vn = {
  separator: " : ",
  contentStyle: {
    margin: 0,
    padding: 10,
    backgroundColor: "#fff",
    border: "1px solid #ccc",
    whiteSpace: "nowrap"
  },
  itemStyle: {
    display: "block",
    paddingTop: 4,
    paddingBottom: 4,
    color: "#000"
  },
  labelStyle: {},
  accessibilityLayer: !1
};
function QO(e, t) {
  return t == null ? e : (0, qo.default)(e, t);
}
var JO = (e) => {
  var { separator: t = vn.separator, contentStyle: r, itemStyle: n, labelStyle: i = vn.labelStyle, payload: a, formatter: o, itemSorter: l, wrapperClassName: u, labelClassName: s, label: c, labelFormatter: f, accessibilityLayer: d = vn.accessibilityLayer } = e, v = () => {
    if (a && a.length) {
      var A = {
        padding: 0,
        margin: 0
      }, O = QO(a, l).map((j, T) => {
        if (!j || j.type === "none") return null;
        var M = j.formatter || o || ZO, { value: F, name: D } = j, L = F, $ = D;
        if (M) {
          var W = M(F, D, j, T, a);
          if (Array.isArray(W)) [L, $] = W;
          else if (W != null) L = W;
          else return null;
        }
        var N = ei(ei({}, vn.itemStyle), {}, { color: j.color || vn.itemStyle.color }, n);
        return /* @__PURE__ */ y.createElement("li", {
          className: "recharts-tooltip-item",
          key: "tooltip-item-".concat(T),
          style: N
        }, Ut($) ? /* @__PURE__ */ y.createElement("span", { className: "recharts-tooltip-item-name" }, $) : null, Ut($) ? /* @__PURE__ */ y.createElement("span", { className: "recharts-tooltip-item-separator" }, t) : null, /* @__PURE__ */ y.createElement("span", { className: "recharts-tooltip-item-value" }, L), /* @__PURE__ */ y.createElement("span", { className: "recharts-tooltip-item-unit" }, j.unit || ""));
      });
      return /* @__PURE__ */ y.createElement("ul", {
        className: "recharts-tooltip-item-list",
        style: A
      }, O);
    }
    return null;
  }, h = ei(ei({}, vn.contentStyle), r), m = ei({ margin: 0 }, i), g = !pe(c), p = g ? c : "", x = ie("recharts-default-tooltip", u), _ = ie("recharts-tooltip-label", s);
  g && f && a !== void 0 && a !== null && (p = f(c, a));
  var P = d ? {
    role: "status",
    "aria-live": "assertive"
  } : {};
  return /* @__PURE__ */ y.createElement("div", Wu({
    className: x,
    style: h
  }, P), /* @__PURE__ */ y.createElement("p", {
    className: _,
    style: m
  }, /* @__PURE__ */ y.isValidElement(p) ? p : "".concat(p)), v());
}, ti = "recharts-tooltip-wrapper", eA = { visibility: "hidden" };
function tA(e) {
  var { coordinate: t, translateX: r, translateY: n } = e;
  return ie(ti, {
    ["".concat(ti, "-right")]: Z(r) && t && Z(t.x) && r >= t.x,
    ["".concat(ti, "-left")]: Z(r) && t && Z(t.x) && r < t.x,
    ["".concat(ti, "-bottom")]: Z(n) && t && Z(t.y) && n >= t.y,
    ["".concat(ti, "-top")]: Z(n) && t && Z(t.y) && n < t.y
  });
}
function wd(e) {
  var { allowEscapeViewBox: t, coordinate: r, key: n, offset: i, position: a, reverseDirection: o, tooltipDimension: l, viewBox: u, viewBoxDimension: s } = e;
  if (a && Z(a[n])) return a[n];
  var c = r[n] - l - (i > 0 ? i : 0), f = r[n] + i;
  if (t[n]) return o[n] ? c : f;
  var d = u[n];
  return d == null ? 0 : o[n] ? c < d ? Math.max(f, d) : Math.max(c, d) : s == null ? 0 : f + l > d + s ? Math.max(c, d) : Math.max(f, d);
}
function rA(e) {
  var { translateX: t, translateY: r, useTranslate3d: n } = e;
  return { transform: n ? "translate3d(".concat(t, "px, ").concat(r, "px, 0)") : "translate(".concat(t, "px, ").concat(r, "px)") };
}
function nA(e) {
  var { allowEscapeViewBox: t, coordinate: r, offsetTop: n, offsetLeft: i, position: a, reverseDirection: o, tooltipBox: l, useTranslate3d: u, viewBox: s } = e, c, f, d;
  return l.height > 0 && l.width > 0 && r ? (f = wd({
    allowEscapeViewBox: t,
    coordinate: r,
    key: "x",
    offset: i,
    position: a,
    reverseDirection: o,
    tooltipDimension: l.width,
    viewBox: s,
    viewBoxDimension: s.width
  }), d = wd({
    allowEscapeViewBox: t,
    coordinate: r,
    key: "y",
    offset: n,
    position: a,
    reverseDirection: o,
    tooltipDimension: l.height,
    viewBox: s,
    viewBoxDimension: s.height
  }), c = rA({
    translateX: f,
    translateY: d,
    useTranslate3d: u
  })) : c = eA, {
    cssProperties: c,
    cssClasses: tA({
      translateX: f,
      translateY: d,
      coordinate: r
    })
  };
}
var iA = () => !(typeof window < "u" && window.document && window.document.createElement && window.setTimeout), Fn = {
  devToolsEnabled: !0,
  isSsr: iA()
};
function Iy() {
  var [e, t] = ke(() => Fn.isSsr || !window.matchMedia ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return xe(() => {
    if (window.matchMedia) {
      var r = window.matchMedia("(prefers-reduced-motion: reduce)"), n = () => {
        t(r.matches);
      };
      return r.addEventListener("change", n), () => {
        r.removeEventListener("change", n);
      };
    }
  }, []), e;
}
function xd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function hn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? xd(Object(r), !0).forEach(function(n) {
      aA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : xd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function aA(e, t, r) {
  return (t = oA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function oA(e) {
  var t = lA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function lA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function uA(e) {
  if (!(e.prefersReducedMotion && e.isAnimationActive === "auto") && e.isAnimationActive && e.active)
    return "transform ".concat(e.animationDuration, "ms ").concat(e.animationEasing);
}
function sA(e) {
  var t, r, n, i, a, o, l = Iy(), [u, s] = y.useState(() => ({
    dismissed: !1,
    dismissedAtCoordinate: {
      x: 0,
      y: 0
    }
  }));
  y.useEffect(() => {
    var v = (h) => {
      if (h.key === "Escape") {
        var m, g, p, x;
        s({
          dismissed: !0,
          dismissedAtCoordinate: {
            x: (m = (g = e.coordinate) === null || g === void 0 ? void 0 : g.x) !== null && m !== void 0 ? m : 0,
            y: (p = (x = e.coordinate) === null || x === void 0 ? void 0 : x.y) !== null && p !== void 0 ? p : 0
          }
        });
      }
    };
    return document.addEventListener("keydown", v), () => {
      document.removeEventListener("keydown", v);
    };
  }, [(t = e.coordinate) === null || t === void 0 ? void 0 : t.x, (r = e.coordinate) === null || r === void 0 ? void 0 : r.y]), u.dismissed && (((n = (i = e.coordinate) === null || i === void 0 ? void 0 : i.x) !== null && n !== void 0 ? n : 0) !== u.dismissedAtCoordinate.x || ((a = (o = e.coordinate) === null || o === void 0 ? void 0 : o.y) !== null && a !== void 0 ? a : 0) !== u.dismissedAtCoordinate.y) && s(hn(hn({}, u), {}, { dismissed: !1 }));
  var { cssClasses: c, cssProperties: f } = nA({
    allowEscapeViewBox: e.allowEscapeViewBox,
    coordinate: e.coordinate,
    offsetLeft: typeof e.offset == "number" ? e.offset : e.offset.x,
    offsetTop: typeof e.offset == "number" ? e.offset : e.offset.y,
    position: e.position,
    reverseDirection: e.reverseDirection,
    tooltipBox: {
      height: e.lastBoundingBox.height,
      width: e.lastBoundingBox.width
    },
    useTranslate3d: e.useTranslate3d,
    viewBox: e.viewBox
  }), d = hn(hn({}, e.hasPortalFromProps ? {} : hn(hn({ transition: uA({
    prefersReducedMotion: l,
    isAnimationActive: e.isAnimationActive,
    active: e.active,
    animationDuration: e.animationDuration,
    animationEasing: e.animationEasing
  }) }, f), {}, {
    pointerEvents: "none",
    position: "absolute",
    top: 0,
    left: 0
  })), {}, { visibility: !u.dismissed && e.active && e.hasPayload ? "visible" : "hidden" }, e.wrapperStyle);
  return /* @__PURE__ */ y.createElement("div", {
    xmlns: "http://www.w3.org/1999/xhtml",
    tabIndex: -1,
    className: c,
    style: d,
    ref: e.innerRef
  }, e.children);
}
var cA = /* @__PURE__ */ y.memo(sA), Cy = () => {
  var e;
  return (e = G((t) => t.rootProps.accessibilityLayer)) !== null && e !== void 0 ? e : !0;
};
function Uu() {
  return Uu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Uu.apply(null, arguments);
}
function _d(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Pd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? _d(Object(r), !0).forEach(function(n) {
      fA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : _d(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function fA(e, t, r) {
  return (t = dA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function dA(e) {
  var t = vA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function vA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Od = {
  curveBasisClosed: Lw,
  curveBasisOpen: Rw,
  curveBasis: $w,
  curveBumpX: _w,
  curveBumpY: Pw,
  curveLinearClosed: Bw,
  curveLinear: Fo,
  curveMonotoneX: zw,
  curveMonotoneY: Fw,
  curveNatural: Kw,
  curveStep: Ww,
  curveStepAfter: qw,
  curveStepBefore: Uw
}, to = (e) => ae(e.x) && ae(e.y), Ad = (e) => e.base != null && to(e.base) && to(e), ri = (e) => e.x, ni = (e) => e.y, hA = (e, t) => {
  if (typeof e == "function") return e;
  var r = "curve".concat($i(e));
  if ((r === "curveMonotone" || r === "curveBump") && t) {
    var n = Od["".concat(r).concat(t === "vertical" ? "Y" : "X")];
    if (n) return n;
  }
  return Od[r] || Fo;
}, Sd = {
  connectNulls: !1,
  type: "linear"
}, pA = (e) => {
  var { type: t = Sd.type, points: r = [], baseLine: n, layout: i, connectNulls: a = Sd.connectNulls } = e, o = hA(t, i), l = a ? r.filter(to) : r;
  if (Array.isArray(n)) {
    var u, s = r.map((f, d) => Pd(Pd({}, f), {}, { base: n[d] }));
    return i === "vertical" ? u = ca().y(ni).x1(ri).x0((f) => f.base.x) : u = ca().x(ri).y1(ni).y0((f) => f.base.y), u.defined(Ad).curve(o)(a ? s.filter(Ad) : s);
  }
  var c;
  return i === "vertical" && Z(n) ? c = ca().y(ni).x1(ri).x0(n) : Z(n) ? c = ca().x(ri).y1(ni).y0(n) : c = em().x(ri).y(ni), c.defined(to).curve(o)(l);
}, En = (e) => {
  var { className: t, points: r, path: n, pathRef: i } = e, a = Cr();
  if ((!r || !r.length) && !n) return null;
  var o = {
    type: e.type,
    points: e.points,
    baseLine: e.baseLine,
    layout: e.layout || a,
    connectNulls: e.connectNulls
  }, l = r && r.length ? pA(o) : n;
  return /* @__PURE__ */ y.createElement("path", Uu({}, me(e), Ts(e), {
    className: ie("recharts-curve", t),
    d: l === null ? void 0 : l,
    ref: i
  }));
}, mA = [
  "x",
  "y",
  "top",
  "left",
  "width",
  "height",
  "className"
];
function qu() {
  return qu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, qu.apply(null, arguments);
}
function Ed(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function yA(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ed(Object(r), !0).forEach(function(n) {
      gA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Ed(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function gA(e, t, r) {
  return (t = bA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function bA(e) {
  var t = wA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function wA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function xA(e, t) {
  if (e == null) return {};
  var r, n, i = _A(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function _A(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var PA = (e, t, r, n, i, a) => "M".concat(e, ",").concat(i, "v").concat(n, "M").concat(a, ",").concat(t, "h").concat(r), OA = (e) => {
  var { x: t = 0, y: r = 0, top: n = 0, left: i = 0, width: a = 0, height: o = 0, className: l } = e, u = xA(e, mA), s = yA({
    x: t,
    y: r,
    top: n,
    left: i,
    width: a,
    height: o
  }, u);
  return !Z(t) || !Z(r) || !Z(a) || !Z(o) || !Z(n) || !Z(i) ? null : /* @__PURE__ */ y.createElement("path", qu({}, Ee(s), {
    className: ie("recharts-cross", l),
    d: PA(t, r, a, o, n, i)
  }));
};
function AA(e, t, r, n) {
  var i = n / 2;
  return {
    stroke: "none",
    fill: "#ccc",
    x: e === "horizontal" ? t.x - i : r.left + 0.5,
    y: e === "horizontal" ? r.top + 0.5 : t.y - i,
    width: e === "horizontal" ? n : r.width - 1,
    height: e === "horizontal" ? r.height - 1 : n
  };
}
function kd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function jd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? kd(Object(r), !0).forEach(function(n) {
      SA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : kd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function SA(e, t, r) {
  return (t = EA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function EA(e) {
  var t = kA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function kA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var jA = (e) => e.replace(/([A-Z])/g, (t) => "-".concat(t.toLowerCase())), Ty = (e, t, r) => e.map((n) => "".concat(jA(n), " ").concat(t, "ms ").concat(r)).join(","), IA = (e, t) => [Object.keys(e), Object.keys(t)].reduce((r, n) => r.filter((i) => n.includes(i))), Si = (e, t) => Object.keys(t).reduce((r, n) => jd(jd({}, r), {}, { [n]: e(n, t[n]) }), {});
function Id(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function De(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Id(Object(r), !0).forEach(function(n) {
      CA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Id(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function CA(e, t, r) {
  return (t = TA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function TA(e) {
  var t = MA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function MA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var ro = (e, t, r) => e + (t - e) * r, Hu = (e) => {
  var { from: t, to: r } = e;
  return t !== r;
}, My = (e, t, r) => {
  var n = Si((i, a) => {
    if (Hu(a)) {
      var [o, l] = e(a.from, a.to, a.velocity);
      return De(De({}, a), {}, {
        from: o,
        velocity: l
      });
    }
    return a;
  }, t);
  return r < 1 ? Si((i, a) => Hu(a) && n[i] != null ? De(De({}, a), {}, {
    velocity: ro(a.velocity, n[i].velocity, r),
    from: ro(a.from, n[i].from, r)
  }) : a, t) : My(e, n, r - 1);
};
function DA(e, t, r, n, i, a) {
  var o, l = n.reduce((d, v) => De(De({}, d), {}, { [v]: {
    from: e[v],
    velocity: 0,
    to: t[v]
  } }), {}), u = () => Si((d, v) => v.from, l), s = () => !Object.values(l).filter(Hu).length, c = null, f = (d) => {
    o || (o = d);
    var v = (d - o) / r.dt;
    l = My(r, l, v), i(De(De(De({}, e), t), u())), o = d, s() || (c = a.setTimeout(f));
  };
  return () => (c = a.setTimeout(f), () => {
    var d;
    (d = c) === null || d === void 0 || d();
  });
}
function NA(e, t, r, n, i, a, o) {
  var l = null, u = i.reduce((f, d) => {
    var v = e[d], h = t[d];
    return v == null || h == null ? f : De(De({}, f), {}, { [d]: [v, h] });
  }, {}), s, c = (f) => {
    s || (s = f);
    var d = (f - s) / n, v = Si((m, g) => ro(...g, r(d)), u);
    if (a(De(De(De({}, e), t), v)), d < 1) l = o.setTimeout(c);
    else {
      var h = Si((m, g) => ro(...g, r(1)), u);
      a(De(De(De({}, e), t), h));
    }
  };
  return () => (l = o.setTimeout(c), () => {
    var f;
    (f = l) === null || f === void 0 || f();
  });
}
var $A = (e, t, r, n, i, a) => {
  var o = IA(e, t);
  return r == null ? () => (i(De(De({}, e), t)), () => {
  }) : r.isStepper === !0 ? DA(e, t, r, o, i, a) : NA(e, t, r, n, o, i, a);
};
var Dy = (e, t) => [
  0,
  3 * e,
  3 * t - 6 * e,
  3 * e - 3 * t + 1
], Ny = (e, t) => e.map((r, n) => r * t ** n).reduce((r, n) => r + n), Cd = (e, t) => (r) => Ny(Dy(e, t), r), LA = (e, t) => (r) => Ny([...Dy(e, t).map((n, i) => n * i).slice(1), 0], r), RA = (e) => {
  var t, r = e.split("(");
  if (r.length !== 2 || r[0] !== "cubic-bezier") return null;
  var n = (t = r[1]) === null || t === void 0 || (t = t.split(")")[0]) === null || t === void 0 ? void 0 : t.split(",");
  if (n == null || n.length !== 4) return null;
  var i = n.map((a) => parseFloat(a));
  return [
    i[0],
    i[1],
    i[2],
    i[3]
  ];
}, BA = function() {
  for (var t = arguments.length, r = new Array(t), n = 0; n < t; n++) r[n] = arguments[n];
  if (r.length === 1) switch (r[0]) {
    case "linear":
      return [
        0,
        0,
        1,
        1
      ];
    case "ease":
      return [
        0.25,
        0.1,
        0.25,
        1
      ];
    case "ease-in":
      return [
        0.42,
        0,
        1,
        1
      ];
    case "ease-out":
      return [
        0.42,
        0,
        0.58,
        1
      ];
    case "ease-in-out":
      return [
        0,
        0,
        0.58,
        1
      ];
    default:
      var i = RA(r[0]);
      if (i) return i;
  }
  return r.length === 4 ? r : [
    0,
    0,
    1,
    1
  ];
}, zA = (e, t, r, n) => {
  var i = Cd(e, r), a = Cd(t, n), o = LA(e, r), l = (s) => s > 1 ? 1 : s < 0 ? 0 : s, u = (s) => {
    for (var c = s > 1 ? 1 : s, f = c, d = 0; d < 8; ++d) {
      var v = i(f) - c, h = o(f);
      if (Math.abs(v - c) < 1e-4 || h < 1e-4) return a(f);
      f = l(f - v / h);
    }
    return a(f);
  };
  return u.isStepper = !1, u;
}, Td = function() {
  return zA(...BA(...arguments));
}, FA = function() {
  var { stiff: t = 100, damping: r = 8, dt: n = 17 } = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, i = (a, o, l) => {
    var u = l + (-(a - o) * t - l * r) * n / 1e3, s = l * n / 1e3 + a;
    return Math.abs(s - o) < 1e-4 && Math.abs(u) < 1e-4 ? [o, 0] : [s, u];
  };
  return i.isStepper = !0, i.dt = n, i;
}, KA = (e) => {
  if (typeof e == "string") switch (e) {
    case "ease":
    case "ease-in-out":
    case "ease-out":
    case "ease-in":
    case "linear":
      return Td(e);
    case "spring":
      return FA();
    default:
      if (e.split("(")[0] === "cubic-bezier") return Td(e);
  }
  return typeof e == "function" ? e : null;
};
function WA(e) {
  var t, r = () => null, n = !1, i = null, a = (o) => {
    if (!n) {
      if (Array.isArray(o)) {
        if (!o.length) return;
        var [l, ...u] = o;
        if (typeof l == "number") {
          i = e.setTimeout(a.bind(null, u), l);
          return;
        }
        a(l), i = e.setTimeout(a.bind(null, u));
        return;
      }
      typeof o == "string" && (t = o, r(t)), typeof o == "object" && (t = o, r(t)), typeof o == "function" && o();
    }
  };
  return {
    stop: () => {
      n = !0;
    },
    start: (o) => {
      n = !1, i && (i(), i = null), a(o);
    },
    subscribe: (o) => (r = o, () => {
      r = () => null;
    }),
    getTimeoutController: () => e
  };
}
var UA = class {
  setTimeout(e) {
    var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0, r = performance.now(), n = null, i = (a) => {
      a - r >= t ? e(a) : typeof requestAnimationFrame == "function" && (n = requestAnimationFrame(i));
    };
    return n = requestAnimationFrame(i), () => {
      n != null && cancelAnimationFrame(n);
    };
  }
};
function qA() {
  return WA(new UA());
}
var HA = /* @__PURE__ */ at(qA);
function VA(e, t) {
  var r = dt(HA);
  return Ze(() => t ?? r(e), [
    e,
    t,
    r
  ]);
}
var YA = {
  begin: 0,
  duration: 1e3,
  easing: "ease",
  isActive: !0,
  canBegin: !0,
  onAnimationEnd: () => {
  },
  onAnimationStart: () => {
  }
}, Md = { t: 0 }, Yl = { t: 1 };
function on(e) {
  var t = ge(e, YA), { isActive: r, canBegin: n, duration: i, easing: a, begin: o, onAnimationEnd: l, onAnimationStart: u, children: s } = t, c = Iy(), f = r === "auto" ? !Fn.isSsr && !c : r, d = VA(t.animationId, t.animationManager), [v, h] = ke(f ? Md : Yl), m = re(null);
  return xe(() => {
    f || h(Yl);
  }, [f]), xe(() => {
    if (!f || !n) return Dt;
    var g = $A(Md, Yl, KA(a), i, h, d.getTimeoutController()), p = () => {
      m.current = g();
    };
    return d.start([
      u,
      o,
      p,
      i,
      l
    ]), () => {
      d.stop(), m.current && m.current(), l();
    };
  }, [
    f,
    n,
    i,
    a,
    o,
    u,
    l,
    d
  ]), s(v.t);
}
function ln(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "animation-", r = re(bi(t)), n = re(e);
  return n.current !== e && (r.current = bi(t), n.current = e), r.current;
}
var GA = ["radius"], XA = ["radius"], Dd, Nd, $d, Ld, Rd, Bd, zd, Fd, Kd, Wd;
function Ud(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function qd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ud(Object(r), !0).forEach(function(n) {
      ZA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Ud(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function ZA(e, t, r) {
  return (t = QA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function QA(e) {
  var t = JA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function JA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function no() {
  return no = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, no.apply(null, arguments);
}
function Hd(e, t) {
  if (e == null) return {};
  var r, n, i = eS(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function eS(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Lt(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var Vd = (e, t, r, n, i) => {
  var a = _r(r), o = _r(n), l = Math.min(Math.abs(a) / 2, Math.abs(o) / 2), u = o >= 0 ? 1 : -1, s = a >= 0 ? 1 : -1, c = o >= 0 && a >= 0 || o < 0 && a < 0 ? 1 : 0, f;
  if (l > 0 && Array.isArray(i)) {
    for (var d = [
      0,
      0,
      0,
      0
    ], v = 0, h = 4; v < h; v++) {
      var m, g = (m = i[v]) !== null && m !== void 0 ? m : 0;
      d[v] = g > l ? l : g;
    }
    f = Oe(Dd || (Dd = Lt([
      "M",
      ",",
      ""
    ])), e, t + u * d[0]), d[0] > 0 && (f += Oe(Nd || (Nd = Lt([
      "A ",
      ",",
      ",0,0,",
      ",",
      ",",
      ""
    ])), d[0], d[0], c, e + s * d[0], t)), f += Oe($d || ($d = Lt([
      "L ",
      ",",
      ""
    ])), e + r - s * d[1], t), d[1] > 0 && (f += Oe(Ld || (Ld = Lt([
      "A ",
      ",",
      ",0,0,",
      `,
        `,
      ",",
      ""
    ])), d[1], d[1], c, e + r, t + u * d[1])), f += Oe(Rd || (Rd = Lt([
      "L ",
      ",",
      ""
    ])), e + r, t + n - u * d[2]), d[2] > 0 && (f += Oe(Bd || (Bd = Lt([
      "A ",
      ",",
      ",0,0,",
      `,
        `,
      ",",
      ""
    ])), d[2], d[2], c, e + r - s * d[2], t + n)), f += Oe(zd || (zd = Lt([
      "L ",
      ",",
      ""
    ])), e + s * d[3], t + n), d[3] > 0 && (f += Oe(Fd || (Fd = Lt([
      "A ",
      ",",
      ",0,0,",
      `,
        `,
      ",",
      ""
    ])), d[3], d[3], c, e, t + n - u * d[3])), f += "Z";
  } else if (l > 0 && i === +i && i > 0) {
    var p = Math.min(l, i);
    f = Oe(Kd || (Kd = Lt([
      "M ",
      ",",
      `
            A `,
      ",",
      ",0,0,",
      ",",
      ",",
      `
            L `,
      ",",
      `
            A `,
      ",",
      ",0,0,",
      ",",
      ",",
      `
            L `,
      ",",
      `
            A `,
      ",",
      ",0,0,",
      ",",
      ",",
      `
            L `,
      ",",
      `
            A `,
      ",",
      ",0,0,",
      ",",
      ",",
      " Z"
    ])), e, t + u * p, p, p, c, e + s * p, t, e + r - s * p, t, p, p, c, e + r, t + u * p, e + r, t + n - u * p, p, p, c, e + r - s * p, t + n, e + s * p, t + n, p, p, c, e, t + n - u * p);
  } else f = Oe(Wd || (Wd = Lt([
    "M ",
    ",",
    " h ",
    " v ",
    " h ",
    " Z"
  ])), e, t, r, n, -r);
  return f;
}, Yd = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  radius: 0,
  isAnimationActive: !1,
  isUpdateAnimationActive: !1,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease"
}, $y = (e) => {
  var t = ge(e, Yd), r = re(null), [n, i] = ke(-1);
  xe(() => {
    if (r.current && r.current.getTotalLength) try {
      var U = r.current.getTotalLength();
      U && i(U);
    } catch {
    }
  }, []);
  var { x: a, y: o, width: l, height: u, radius: s, className: c } = t, { animationEasing: f, animationDuration: d, animationBegin: v, isAnimationActive: h, isUpdateAnimationActive: m } = t, g = re(l), p = re(u), x = re(a), _ = re(o), P = ln(Ze(() => ({
    x: a,
    y: o,
    width: l,
    height: u,
    radius: s
  }), [
    a,
    o,
    l,
    u,
    s
  ]), "rectangle-");
  if (a !== +a || o !== +o || l !== +l || u !== +u || l === 0 || u === 0) return null;
  var A = ie("recharts-rectangle", c);
  if (!m) {
    var O = Ee(t), { radius: j } = O, T = Hd(O, GA);
    return /* @__PURE__ */ y.createElement("path", no({}, T, {
      x: _r(a),
      y: _r(o),
      width: _r(l),
      height: _r(u),
      radius: typeof s == "number" ? s : void 0,
      className: A,
      d: Vd(a, o, l, u, s)
    }));
  }
  var M = g.current, F = p.current, D = x.current, L = _.current, $ = "0px ".concat(n === -1 ? 1 : n, "px"), W = "".concat(n, "px ").concat(n, "px"), N = Ty(["strokeDasharray"], d, typeof f == "string" ? f : Yd.animationEasing);
  return /* @__PURE__ */ y.createElement(on, {
    animationId: P,
    key: P,
    canBegin: n > 0,
    duration: d,
    easing: f,
    isActive: m,
    begin: v
  }, (U) => {
    var K = ue(M, l, U), b = ue(F, u, U), w = ue(D, a, U), E = ue(L, o, U);
    r.current && (g.current = K, p.current = b, x.current = w, _.current = E);
    var S;
    h ? U > 0 ? S = {
      transition: N,
      strokeDasharray: W
    } : S = { strokeDasharray: $ } : S = { strokeDasharray: W };
    var I = Ee(t), { radius: k } = I, R = Hd(I, XA);
    return /* @__PURE__ */ y.createElement("path", no({}, R, {
      radius: typeof s == "number" ? s : void 0,
      className: A,
      d: Vd(w, E, K, b, s),
      ref: r,
      style: qd(qd({}, S), t.style)
    }));
  });
};
function Gd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Xd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Gd(Object(r), !0).forEach(function(n) {
      tS(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Gd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function tS(e, t, r) {
  return (t = rS(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function rS(e) {
  var t = nS(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function nS(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var io = Math.PI / 180, ao = (e) => e * Math.PI / 180, iS = (e) => e * 180 / Math.PI, de = (e, t, r, n) => ({
  x: e + Math.cos(-io * n) * r,
  y: t + Math.sin(-io * n) * r
}), Ly = function(t, r) {
  var n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: 0,
    height: 0,
    brushBottom: 0
  };
  return Math.min(Math.abs(t - (n.left || 0) - (n.right || 0)), Math.abs(r - (n.top || 0) - (n.bottom || 0))) / 2;
}, aS = (e, t) => {
  var { x: r, y: n } = e, { x: i, y: a } = t;
  return Math.sqrt((r - i) ** 2 + (n - a) ** 2);
}, oS = (e, t) => {
  var { x: r, y: n } = e, { cx: i, cy: a } = t, o = aS({
    x: r,
    y: n
  }, {
    x: i,
    y: a
  });
  if (o <= 0) return {
    radius: o,
    angle: 0
  };
  var l = (r - i) / o, u = Math.acos(l);
  return n > a && (u = 2 * Math.PI - u), {
    radius: o,
    angle: iS(u),
    angleInRadian: u
  };
}, lS = (e) => {
  var { startAngle: t, endAngle: r } = e, n = Math.floor(t / 360), i = Math.floor(r / 360), a = Math.min(n, i);
  return {
    startAngle: t - a * 360,
    endAngle: r - a * 360
  };
}, uS = (e, t) => {
  var { startAngle: r, endAngle: n } = t, i = Math.floor(r / 360), a = Math.floor(n / 360);
  return e + Math.min(i, a) * 360;
}, sS = (e, t) => {
  var { relativeX: r, relativeY: n } = e, { radius: i, angle: a } = oS({
    x: r,
    y: n
  }, t), { innerRadius: o, outerRadius: l } = t;
  if (i < o || i > l || i === 0) return null;
  var { startAngle: u, endAngle: s } = lS(t), c = a, f;
  if (u <= s) {
    for (; c > s; ) c -= 360;
    for (; c < u; ) c += 360;
    f = c >= u && c <= s;
  } else {
    for (; c > u; ) c -= 360;
    for (; c < s; ) c += 360;
    f = c >= s && c <= u;
  }
  return f ? Xd(Xd({}, t), {}, {
    radius: i,
    angle: uS(c, t)
  }) : null;
};
function Ry(e) {
  var { cx: t, cy: r, radius: n, startAngle: i, endAngle: a } = e;
  return {
    points: [de(t, r, n, i), de(t, r, n, a)],
    cx: t,
    cy: r,
    radius: n,
    startAngle: i,
    endAngle: a
  };
}
var Zd, Qd, Jd, ev, tv, rv, nv;
function Vu() {
  return Vu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Vu.apply(null, arguments);
}
function Fr(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var cS = (e, t) => ze(t - e) * Math.min(Math.abs(t - e), 359.999), ga = (e) => {
  var { cx: t, cy: r, radius: n, angle: i, sign: a, isExternal: o, cornerRadius: l, cornerIsExternal: u } = e, s = l * (o ? 1 : -1) + n, c = Math.asin(l / s) / io, f = u ? i : i + a * c, d = de(t, r, s, f), v = de(t, r, n, f), h = u ? i - a * c : i;
  return {
    center: d,
    circleTangency: v,
    lineTangency: de(t, r, s * Math.cos(c * io), h),
    theta: c
  };
}, By = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, startAngle: a, endAngle: o } = e, l = cS(a, o), u = a + l, s = de(t, r, i, a), c = de(t, r, i, u), f = Oe(Zd || (Zd = Fr([
    "M ",
    ",",
    `
    A `,
    ",",
    `,0,
    `,
    ",",
    `,
    `,
    ",",
    `
  `
  ])), s.x, s.y, i, i, +(Math.abs(l) > 180), +(a > u), c.x, c.y);
  if (n > 0) {
    var d = de(t, r, n, a), v = de(t, r, n, u);
    f += Oe(Qd || (Qd = Fr([
      "L ",
      ",",
      `
            A `,
      ",",
      `,0,
            `,
      ",",
      `,
            `,
      ",",
      " Z"
    ])), v.x, v.y, n, n, +(Math.abs(l) > 180), +(a <= u), d.x, d.y);
  } else f += Oe(Jd || (Jd = Fr([
    "L ",
    ",",
    " Z"
  ])), t, r);
  return f;
}, fS = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, cornerRadius: a, forceCornerRadius: o, cornerIsExternal: l, startAngle: u, endAngle: s } = e, c = ze(s - u), { circleTangency: f, lineTangency: d, theta: v } = ga({
    cx: t,
    cy: r,
    radius: i,
    angle: u,
    sign: c,
    cornerRadius: a,
    cornerIsExternal: l
  }), { circleTangency: h, lineTangency: m, theta: g } = ga({
    cx: t,
    cy: r,
    radius: i,
    angle: s,
    sign: -c,
    cornerRadius: a,
    cornerIsExternal: l
  }), p = l ? Math.abs(u - s) : Math.abs(u - s) - v - g;
  if (p < 0)
    return o ? Oe(ev || (ev = Fr([
      "M ",
      ",",
      `
        a`,
      ",",
      ",0,0,1,",
      `,0
        a`,
      ",",
      ",0,0,1,",
      `,0
      `
    ])), d.x, d.y, a, a, a * 2, a, a, -a * 2) : By({
      cx: t,
      cy: r,
      innerRadius: n,
      outerRadius: i,
      startAngle: u,
      endAngle: s
    });
  var x = Oe(tv || (tv = Fr([
    "M ",
    ",",
    `
    A`,
    ",",
    ",0,0,",
    ",",
    ",",
    `
    A`,
    ",",
    ",0,",
    ",",
    ",",
    ",",
    `
    A`,
    ",",
    ",0,0,",
    ",",
    ",",
    `
  `
  ])), d.x, d.y, a, a, +(c < 0), f.x, f.y, i, i, +(p > 180), +(c < 0), h.x, h.y, a, a, +(c < 0), m.x, m.y);
  if (n > 0) {
    var { circleTangency: _, lineTangency: P, theta: A } = ga({
      cx: t,
      cy: r,
      radius: n,
      angle: u,
      sign: c,
      isExternal: !0,
      cornerRadius: a,
      cornerIsExternal: l
    }), { circleTangency: O, lineTangency: j, theta: T } = ga({
      cx: t,
      cy: r,
      radius: n,
      angle: s,
      sign: -c,
      isExternal: !0,
      cornerRadius: a,
      cornerIsExternal: l
    }), M = l ? Math.abs(u - s) : Math.abs(u - s) - A - T;
    if (M < 0 && a === 0) return "".concat(x, "L").concat(t, ",").concat(r, "Z");
    x += Oe(rv || (rv = Fr([
      "L",
      ",",
      `
      A`,
      ",",
      ",0,0,",
      ",",
      ",",
      `
      A`,
      ",",
      ",0,",
      ",",
      ",",
      ",",
      `
      A`,
      ",",
      ",0,0,",
      ",",
      ",",
      "Z"
    ])), j.x, j.y, a, a, +(c < 0), O.x, O.y, n, n, +(M > 180), +(c > 0), _.x, _.y, a, a, +(c < 0), P.x, P.y);
  } else x += Oe(nv || (nv = Fr([
    "L",
    ",",
    "Z"
  ])), t, r);
  return x;
}, dS = {
  cx: 0,
  cy: 0,
  innerRadius: 0,
  outerRadius: 0,
  startAngle: 0,
  endAngle: 0,
  cornerRadius: 0,
  forceCornerRadius: !1,
  cornerIsExternal: !1
}, zy = (e) => {
  var t = ge(e, dS), { cx: r, cy: n, innerRadius: i, outerRadius: a, cornerRadius: o, forceCornerRadius: l, cornerIsExternal: u, startAngle: s, endAngle: c, className: f } = t;
  if (a < i || s === c) return null;
  var d = ie("recharts-sector", f), v = a - i, h = Xe(o, v, 0, !0), m;
  return h > 0 && Math.abs(s - c) < 360 ? m = fS({
    cx: r,
    cy: n,
    innerRadius: i,
    outerRadius: a,
    cornerRadius: Math.min(h, v / 2),
    forceCornerRadius: l,
    cornerIsExternal: u,
    startAngle: s,
    endAngle: c
  }) : m = By({
    cx: r,
    cy: n,
    innerRadius: i,
    outerRadius: a,
    startAngle: s,
    endAngle: c
  }), /* @__PURE__ */ y.createElement("path", Vu({}, Ee(t), {
    className: d,
    d: m
  }));
};
function vS(e, t, r) {
  if (e === "horizontal") return [{
    x: t.x,
    y: r.top
  }, {
    x: t.x,
    y: r.top + r.height
  }];
  if (e === "vertical") return [{
    x: r.left,
    y: t.y
  }, {
    x: r.left + r.width,
    y: t.y
  }];
  if (gm(t)) {
    if (e === "centric") {
      var { cx: n, cy: i, innerRadius: a, outerRadius: o, angle: l } = t, u = de(n, i, a, l), s = de(n, i, o, l);
      return [{
        x: u.x,
        y: u.y
      }, {
        x: s.x,
        y: s.y
      }];
    }
    return Ry(t);
  }
}
var hS = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Im();
  function r(n) {
    return t.isSymbol(n) ? NaN : Number(n);
  }
  e.toNumber = r;
})), pS = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = hS();
  function r(n) {
    return n ? (n = t.toNumber(n), n === 1 / 0 || n === -1 / 0 ? (n < 0 ? -1 : 1) * Number.MAX_VALUE : n === n ? n : 0) : n === 0 ? n : 0;
  }
  e.toFinite = r;
})), mS = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Cm(), r = pS();
  function n(i, a, o) {
    o && typeof o != "number" && t.isIterateeCall(i, a, o) && (a = o = void 0), i = r.toFinite(i), a === void 0 ? (a = i, i = 0) : a = r.toFinite(a), o = o === void 0 ? i < a ? 1 : -1 : r.toFinite(o);
    const l = Math.max(Math.ceil((a - i) / (o || 1)), 0), u = new Array(l);
    for (let s = 0; s < l; s++)
      u[s] = i, i += o;
    return u;
  }
  e.range = n;
})), yS = /* @__PURE__ */ J(((e, t) => {
  t.exports = mS().range;
})), Fy = /* @__PURE__ */ Mt(yS()), Nt = (e) => e.chartData, Kn = C([Nt], (e) => {
  var t = e.chartData != null ? e.chartData.length - 1 : 0;
  return {
    chartData: e.chartData,
    computedData: e.computedData,
    dataEndIndex: t,
    dataStartIndex: 0
  };
}), Fi = (e, t, r, n) => n ? Kn(e) : Nt(e), Ky = (e, t, r) => r ? Kn(e) : Nt(e), gS = C([Fi], (e) => {
  var { chartData: t, dataStartIndex: r, dataEndIndex: n } = e;
  return t != null ? t.slice(r, n + 1) : [];
}), bS = C([Kn], (e) => {
  var { chartData: t, dataStartIndex: r, dataEndIndex: n } = e;
  return t != null ? t.slice(r, n + 1) : [];
}), wS = C([Nt], (e) => {
  var { chartData: t, dataStartIndex: r, dataEndIndex: n } = e;
  return t != null ? t.slice(r, n + 1) : [];
});
function Ft(e) {
  if (Array.isArray(e) && e.length === 2) {
    var [t, r] = e;
    if (ae(t) && ae(r)) return !0;
  }
  return !1;
}
function iv(e, t, r) {
  return r ? e : [Math.min(e[0], t[0]), Math.max(e[1], t[1])];
}
function Wy(e, t) {
  if (t && typeof e != "function" && Array.isArray(e) && e.length === 2) {
    var [r, n] = e, i, a;
    if (ae(r)) i = r;
    else if (typeof r == "function") return;
    if (ae(n)) a = n;
    else if (typeof n == "function") return;
    var o = [i, a];
    if (Ft(o)) return o;
  }
}
function xS(e, t, r) {
  if (!(!r && t == null)) {
    if (typeof e == "function" && t != null) try {
      var n = e(t, r);
      if (Ft(n)) return iv(n, t, r);
    } catch {
    }
    if (Array.isArray(e) && e.length === 2) {
      var [i, a] = e, o, l;
      if (i === "auto")
        t != null && (o = Math.min(...t));
      else if (Z(i)) o = i;
      else if (typeof i == "function") try {
        t != null && (o = i(t?.[0]));
      } catch {
      }
      else if (typeof i == "string" && nd.test(i)) {
        var u = nd.exec(i);
        if (u == null || u[1] == null || t == null) o = void 0;
        else {
          var s = +u[1];
          o = t[0] - s;
        }
      } else o = t?.[0];
      if (a === "auto")
        t != null && (l = Math.max(...t));
      else if (Z(a)) l = a;
      else if (typeof a == "function") try {
        t != null && (l = a(t?.[1]));
      } catch {
      }
      else if (typeof a == "string" && id.test(a)) {
        var c = id.exec(a);
        if (c == null || c[1] == null || t == null) l = void 0;
        else {
          var f = +c[1];
          l = t[1] + f;
        }
      } else l = t?.[1];
      var d = [o, l];
      if (Ft(d))
        return t == null ? d : iv(d, t, r);
    }
  }
}
var _S = /* @__PURE__ */ J(((e, t) => {
  (function(r) {
    "use strict";
    var n = 1e9, i = {
      precision: 20,
      rounding: 4,
      toExpNeg: -7,
      toExpPos: 21,
      LN10: "2.302585092994045684017991454684364207601101488628772976033327900967572609677352480235997205089598298341967784042286"
    }, a = !0, o = "[DecimalError] ", l = o + "Invalid argument: ", u = o + "Exponent out of range: ", s = Math.floor, c = Math.pow, f = /^(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i, d, v = 1e7, h = 7, m = 9007199254740991, g = s(m / h), p = {};
    p.absoluteValue = p.abs = function() {
      var b = new this.constructor(this);
      return b.s && (b.s = 1), b;
    }, p.comparedTo = p.cmp = function(b) {
      var w, E, S, I, k = this;
      if (b = new k.constructor(b), k.s !== b.s) return k.s || -b.s;
      if (k.e !== b.e) return k.e > b.e ^ k.s < 0 ? 1 : -1;
      for (S = k.d.length, I = b.d.length, w = 0, E = S < I ? S : I; w < E; ++w) if (k.d[w] !== b.d[w]) return k.d[w] > b.d[w] ^ k.s < 0 ? 1 : -1;
      return S === I ? 0 : S > I ^ k.s < 0 ? 1 : -1;
    }, p.decimalPlaces = p.dp = function() {
      var b = this, w = b.d.length - 1, E = (w - b.e) * h;
      if (w = b.d[w], w) for (; w % 10 == 0; w /= 10) E--;
      return E < 0 ? 0 : E;
    }, p.dividedBy = p.div = function(b) {
      return A(this, new this.constructor(b));
    }, p.dividedToIntegerBy = p.idiv = function(b) {
      var w = this, E = w.constructor;
      return L(A(w, new E(b), 0, 1), E.precision);
    }, p.equals = p.eq = function(b) {
      return !this.cmp(b);
    }, p.exponent = function() {
      return j(this);
    }, p.greaterThan = p.gt = function(b) {
      return this.cmp(b) > 0;
    }, p.greaterThanOrEqualTo = p.gte = function(b) {
      return this.cmp(b) >= 0;
    }, p.isInteger = p.isint = function() {
      return this.e > this.d.length - 2;
    }, p.isNegative = p.isneg = function() {
      return this.s < 0;
    }, p.isPositive = p.ispos = function() {
      return this.s > 0;
    }, p.isZero = function() {
      return this.s === 0;
    }, p.lessThan = p.lt = function(b) {
      return this.cmp(b) < 0;
    }, p.lessThanOrEqualTo = p.lte = function(b) {
      return this.cmp(b) < 1;
    }, p.logarithm = p.log = function(b) {
      var w, E = this, S = E.constructor, I = S.precision, k = I + 5;
      if (b === void 0) b = new S(10);
      else if (b = new S(b), b.s < 1 || b.eq(d)) throw Error(o + "NaN");
      if (E.s < 1) throw Error(o + (E.s ? "NaN" : "-Infinity"));
      return E.eq(d) ? new S(0) : (a = !1, w = A(F(E, k), F(b, k), k), a = !0, L(w, I));
    }, p.minus = p.sub = function(b) {
      var w = this;
      return b = new w.constructor(b), w.s == b.s ? $(w, b) : x(w, (b.s = -b.s, b));
    }, p.modulo = p.mod = function(b) {
      var w, E = this, S = E.constructor, I = S.precision;
      if (b = new S(b), !b.s) throw Error(o + "NaN");
      return E.s ? (a = !1, w = A(E, b, 0, 1).times(b), a = !0, E.minus(w)) : L(new S(E), I);
    }, p.naturalExponential = p.exp = function() {
      return O(this);
    }, p.naturalLogarithm = p.ln = function() {
      return F(this);
    }, p.negated = p.neg = function() {
      var b = new this.constructor(this);
      return b.s = -b.s || 0, b;
    }, p.plus = p.add = function(b) {
      var w = this;
      return b = new w.constructor(b), w.s == b.s ? x(w, b) : $(w, (b.s = -b.s, b));
    }, p.precision = p.sd = function(b) {
      var w, E, S, I = this;
      if (b !== void 0 && b !== !!b && b !== 1 && b !== 0) throw Error(l + b);
      if (w = j(I) + 1, S = I.d.length - 1, E = S * h + 1, S = I.d[S], S) {
        for (; S % 10 == 0; S /= 10) E--;
        for (S = I.d[0]; S >= 10; S /= 10) E++;
      }
      return b && w > E ? w : E;
    }, p.squareRoot = p.sqrt = function() {
      var b, w, E, S, I, k, R, z = this, q = z.constructor;
      if (z.s < 1) {
        if (!z.s) return new q(0);
        throw Error(o + "NaN");
      }
      for (b = j(z), a = !1, I = Math.sqrt(+z), I == 0 || I == 1 / 0 ? (w = P(z.d), (w.length + b) % 2 == 0 && (w += "0"), I = Math.sqrt(w), b = s((b + 1) / 2) - (b < 0 || b % 2), I == 1 / 0 ? w = "5e" + b : (w = I.toExponential(), w = w.slice(0, w.indexOf("e") + 1) + b), S = new q(w)) : S = new q(I.toString()), E = q.precision, I = R = E + 3; ; )
        if (k = S, S = k.plus(A(z, k, R + 2)).times(0.5), P(k.d).slice(0, R) === (w = P(S.d)).slice(0, R)) {
          if (w = w.slice(R - 3, R + 1), I == R && w == "4999") {
            if (L(k, E + 1, 0), k.times(k).eq(z)) {
              S = k;
              break;
            }
          } else if (w != "9999") break;
          R += 4;
        }
      return a = !0, L(S, E);
    }, p.times = p.mul = function(b) {
      var w, E, S, I, k, R, z, q, X, Y = this, B = Y.constructor, V = Y.d, Q = (b = new B(b)).d;
      if (!Y.s || !b.s) return new B(0);
      for (b.s *= Y.s, E = Y.e + b.e, q = V.length, X = Q.length, q < X && (k = V, V = Q, Q = k, R = q, q = X, X = R), k = [], R = q + X, S = R; S--; ) k.push(0);
      for (S = X; --S >= 0; ) {
        for (w = 0, I = q + S; I > S; )
          z = k[I] + Q[S] * V[I - S - 1] + w, k[I--] = z % v | 0, w = z / v | 0;
        k[I] = (k[I] + w) % v | 0;
      }
      for (; !k[--R]; ) k.pop();
      return w ? ++E : k.shift(), b.d = k, b.e = E, a ? L(b, B.precision) : b;
    }, p.toDecimalPlaces = p.todp = function(b, w) {
      var E = this, S = E.constructor;
      return E = new S(E), b === void 0 ? E : (_(b, 0, n), w === void 0 ? w = S.rounding : _(w, 0, 8), L(E, b + j(E) + 1, w));
    }, p.toExponential = function(b, w) {
      var E, S = this, I = S.constructor;
      return b === void 0 ? E = W(S, !0) : (_(b, 0, n), w === void 0 ? w = I.rounding : _(w, 0, 8), S = L(new I(S), b + 1, w), E = W(S, !0, b + 1)), E;
    }, p.toFixed = function(b, w) {
      var E, S, I = this, k = I.constructor;
      return b === void 0 ? W(I) : (_(b, 0, n), w === void 0 ? w = k.rounding : _(w, 0, 8), S = L(new k(I), b + j(I) + 1, w), E = W(S.abs(), !1, b + j(S) + 1), I.isneg() && !I.isZero() ? "-" + E : E);
    }, p.toInteger = p.toint = function() {
      var b = this, w = b.constructor;
      return L(new w(b), j(b) + 1, w.rounding);
    }, p.toNumber = function() {
      return +this;
    }, p.toPower = p.pow = function(b) {
      var w, E, S, I, k, R, z = this, q = z.constructor, X = 12, Y = +(b = new q(b));
      if (!b.s) return new q(d);
      if (z = new q(z), !z.s) {
        if (b.s < 1) throw Error(o + "Infinity");
        return z;
      }
      if (z.eq(d)) return z;
      if (S = q.precision, b.eq(d)) return L(z, S);
      if (w = b.e, E = b.d.length - 1, R = w >= E, k = z.s, R) {
        if ((E = Y < 0 ? -Y : Y) <= m) {
          for (I = new q(d), w = Math.ceil(S / h + 4), a = !1; E % 2 && (I = I.times(z), N(I.d, w)), E = s(E / 2), E !== 0; )
            z = z.times(z), N(z.d, w);
          return a = !0, b.s < 0 ? new q(d).div(I) : L(I, S);
        }
      } else if (k < 0) throw Error(o + "NaN");
      return k = k < 0 && b.d[Math.max(w, E)] & 1 ? -1 : 1, z.s = 1, a = !1, I = b.times(F(z, S + X)), a = !0, I = O(I), I.s = k, I;
    }, p.toPrecision = function(b, w) {
      var E, S, I = this, k = I.constructor;
      return b === void 0 ? (E = j(I), S = W(I, E <= k.toExpNeg || E >= k.toExpPos)) : (_(b, 1, n), w === void 0 ? w = k.rounding : _(w, 0, 8), I = L(new k(I), b, w), E = j(I), S = W(I, b <= E || E <= k.toExpNeg, b)), S;
    }, p.toSignificantDigits = p.tosd = function(b, w) {
      var E = this, S = E.constructor;
      return b === void 0 ? (b = S.precision, w = S.rounding) : (_(b, 1, n), w === void 0 ? w = S.rounding : _(w, 0, 8)), L(new S(E), b, w);
    }, p.toString = p.valueOf = p.val = p.toJSON = function() {
      var b = this, w = j(b), E = b.constructor;
      return W(b, w <= E.toExpNeg || w >= E.toExpPos);
    };
    function x(b, w) {
      var E, S, I, k, R, z, q, X, Y = b.constructor, B = Y.precision;
      if (!b.s || !w.s)
        return w.s || (w = new Y(b)), a ? L(w, B) : w;
      if (q = b.d, X = w.d, R = b.e, I = w.e, q = q.slice(), k = R - I, k) {
        for (k < 0 ? (S = q, k = -k, z = X.length) : (S = X, I = R, z = q.length), R = Math.ceil(B / h), z = R > z ? R + 1 : z + 1, k > z && (k = z, S.length = 1), S.reverse(); k--; ) S.push(0);
        S.reverse();
      }
      for (z = q.length, k = X.length, z - k < 0 && (k = z, S = X, X = q, q = S), E = 0; k; )
        E = (q[--k] = q[k] + X[k] + E) / v | 0, q[k] %= v;
      for (E && (q.unshift(E), ++I), z = q.length; q[--z] == 0; ) q.pop();
      return w.d = q, w.e = I, a ? L(w, B) : w;
    }
    function _(b, w, E) {
      if (b !== ~~b || b < w || b > E) throw Error(l + b);
    }
    function P(b) {
      var w, E, S, I = b.length - 1, k = "", R = b[0];
      if (I > 0) {
        for (k += R, w = 1; w < I; w++)
          S = b[w] + "", E = h - S.length, E && (k += M(E)), k += S;
        R = b[w], S = R + "", E = h - S.length, E && (k += M(E));
      } else if (R === 0) return "0";
      for (; R % 10 === 0; ) R /= 10;
      return k + R;
    }
    var A = /* @__PURE__ */ (function() {
      function b(S, I) {
        var k, R = 0, z = S.length;
        for (S = S.slice(); z--; )
          k = S[z] * I + R, S[z] = k % v | 0, R = k / v | 0;
        return R && S.unshift(R), S;
      }
      function w(S, I, k, R) {
        var z, q;
        if (k != R) q = k > R ? 1 : -1;
        else for (z = q = 0; z < k; z++) if (S[z] != I[z]) {
          q = S[z] > I[z] ? 1 : -1;
          break;
        }
        return q;
      }
      function E(S, I, k) {
        for (var R = 0; k--; )
          S[k] -= R, R = S[k] < I[k] ? 1 : 0, S[k] = R * v + S[k] - I[k];
        for (; !S[0] && S.length > 1; ) S.shift();
      }
      return function(S, I, k, R) {
        var z, q, X, Y, B, V, Q, H, te, ee, Be, Pe, _t, Dr, oa, Bl, Pt, la, ua = S.constructor, U1 = S.s == I.s ? 1 : -1, $t = S.d, Ie = I.d;
        if (!S.s) return new ua(S);
        if (!I.s) throw Error(o + "Division by zero");
        for (q = S.e - I.e, Pt = Ie.length, oa = $t.length, Q = new ua(U1), H = Q.d = [], X = 0; Ie[X] == ($t[X] || 0); ) ++X;
        if (Ie[X] > ($t[X] || 0) && --q, k == null ? Pe = k = ua.precision : R ? Pe = k + (j(S) - j(I)) + 1 : Pe = k, Pe < 0) return new ua(0);
        if (Pe = Pe / h + 2 | 0, X = 0, Pt == 1)
          for (Y = 0, Ie = Ie[0], Pe++; (X < oa || Y) && Pe--; X++)
            _t = Y * v + ($t[X] || 0), H[X] = _t / Ie | 0, Y = _t % Ie | 0;
        else {
          for (Y = v / (Ie[0] + 1) | 0, Y > 1 && (Ie = b(Ie, Y), $t = b($t, Y), Pt = Ie.length, oa = $t.length), Dr = Pt, te = $t.slice(0, Pt), ee = te.length; ee < Pt; ) te[ee++] = 0;
          la = Ie.slice(), la.unshift(0), Bl = Ie[0], Ie[1] >= v / 2 && ++Bl;
          do
            Y = 0, z = w(Ie, te, Pt, ee), z < 0 ? (Be = te[0], Pt != ee && (Be = Be * v + (te[1] || 0)), Y = Be / Bl | 0, Y > 1 ? (Y >= v && (Y = v - 1), B = b(Ie, Y), V = B.length, ee = te.length, z = w(B, te, V, ee), z == 1 && (Y--, E(B, Pt < V ? la : Ie, V))) : (Y == 0 && (z = Y = 1), B = Ie.slice()), V = B.length, V < ee && B.unshift(0), E(te, B, ee), z == -1 && (ee = te.length, z = w(Ie, te, Pt, ee), z < 1 && (Y++, E(te, Pt < ee ? la : Ie, ee))), ee = te.length) : z === 0 && (Y++, te = [0]), H[X++] = Y, z && te[0] ? te[ee++] = $t[Dr] || 0 : (te = [$t[Dr]], ee = 1);
          while ((Dr++ < oa || te[0] !== void 0) && Pe--);
        }
        return H[0] || H.shift(), Q.e = q, L(Q, R ? k + j(Q) + 1 : k);
      };
    })();
    function O(b, w) {
      var E, S, I, k, R, z, q = 0, X = 0, Y = b.constructor, B = Y.precision;
      if (j(b) > 16) throw Error(u + j(b));
      if (!b.s) return new Y(d);
      for (w == null ? (a = !1, z = B) : z = w, R = new Y(0.03125); b.abs().gte(0.1); )
        b = b.times(R), X += 5;
      for (S = Math.log(c(2, X)) / Math.LN10 * 2 + 5 | 0, z += S, E = I = k = new Y(d), Y.precision = z; ; ) {
        if (I = L(I.times(b), z), E = E.times(++q), R = k.plus(A(I, E, z)), P(R.d).slice(0, z) === P(k.d).slice(0, z)) {
          for (; X--; ) k = L(k.times(k), z);
          return Y.precision = B, w == null ? (a = !0, L(k, B)) : k;
        }
        k = R;
      }
    }
    function j(b) {
      for (var w = b.e * h, E = b.d[0]; E >= 10; E /= 10) w++;
      return w;
    }
    function T(b, w, E) {
      if (w > b.LN10.sd())
        throw a = !0, E && (b.precision = E), Error(o + "LN10 precision limit exceeded");
      return L(new b(b.LN10), w);
    }
    function M(b) {
      for (var w = ""; b--; ) w += "0";
      return w;
    }
    function F(b, w) {
      var E, S, I, k, R, z, q, X, Y, B = 1, V = 10, Q = b, H = Q.d, te = Q.constructor, ee = te.precision;
      if (Q.s < 1) throw Error(o + (Q.s ? "NaN" : "-Infinity"));
      if (Q.eq(d)) return new te(0);
      if (w == null ? (a = !1, X = ee) : X = w, Q.eq(10))
        return w == null && (a = !0), T(te, X);
      if (X += V, te.precision = X, E = P(H), S = E.charAt(0), k = j(Q), Math.abs(k) < 15e14) {
        for (; S < 7 && S != 1 || S == 1 && E.charAt(1) > 3; )
          Q = Q.times(b), E = P(Q.d), S = E.charAt(0), B++;
        k = j(Q), S > 1 ? (Q = new te("0." + E), k++) : Q = new te(S + "." + E.slice(1));
      } else
        return q = T(te, X + 2, ee).times(k + ""), Q = F(new te(S + "." + E.slice(1)), X - V).plus(q), te.precision = ee, w == null ? (a = !0, L(Q, ee)) : Q;
      for (z = R = Q = A(Q.minus(d), Q.plus(d), X), Y = L(Q.times(Q), X), I = 3; ; ) {
        if (R = L(R.times(Y), X), q = z.plus(A(R, new te(I), X)), P(q.d).slice(0, X) === P(z.d).slice(0, X))
          return z = z.times(2), k !== 0 && (z = z.plus(T(te, X + 2, ee).times(k + ""))), z = A(z, new te(B), X), te.precision = ee, w == null ? (a = !0, L(z, ee)) : z;
        z = q, I += 2;
      }
    }
    function D(b, w) {
      var E, S, I;
      for ((E = w.indexOf(".")) > -1 && (w = w.replace(".", "")), (S = w.search(/e/i)) > 0 ? (E < 0 && (E = S), E += +w.slice(S + 1), w = w.substring(0, S)) : E < 0 && (E = w.length), S = 0; w.charCodeAt(S) === 48; ) ++S;
      for (I = w.length; w.charCodeAt(I - 1) === 48; ) --I;
      if (w = w.slice(S, I), w) {
        if (I -= S, E = E - S - 1, b.e = s(E / h), b.d = [], S = (E + 1) % h, E < 0 && (S += h), S < I) {
          for (S && b.d.push(+w.slice(0, S)), I -= h; S < I; ) b.d.push(+w.slice(S, S += h));
          w = w.slice(S), S = h - w.length;
        } else S -= I;
        for (; S--; ) w += "0";
        if (b.d.push(+w), a && (b.e > g || b.e < -g)) throw Error(u + E);
      } else
        b.s = 0, b.e = 0, b.d = [0];
      return b;
    }
    function L(b, w, E) {
      var S, I, k, R, z, q, X, Y, B = b.d;
      for (R = 1, k = B[0]; k >= 10; k /= 10) R++;
      if (S = w - R, S < 0)
        S += h, I = w, X = B[Y = 0];
      else {
        if (Y = Math.ceil((S + 1) / h), k = B.length, Y >= k) return b;
        for (X = k = B[Y], R = 1; k >= 10; k /= 10) R++;
        S %= h, I = S - h + R;
      }
      if (E !== void 0 && (k = c(10, R - I - 1), z = X / k % 10 | 0, q = w < 0 || B[Y + 1] !== void 0 || X % k, q = E < 4 ? (z || q) && (E == 0 || E == (b.s < 0 ? 3 : 2)) : z > 5 || z == 5 && (E == 4 || q || E == 6 && (S > 0 ? I > 0 ? X / c(10, R - I) : 0 : B[Y - 1]) % 10 & 1 || E == (b.s < 0 ? 8 : 7))), w < 1 || !B[0])
        return q ? (k = j(b), B.length = 1, w = w - k - 1, B[0] = c(10, (h - w % h) % h), b.e = s(-w / h) || 0) : (B.length = 1, B[0] = b.e = b.s = 0), b;
      if (S == 0 ? (B.length = Y, k = 1, Y--) : (B.length = Y + 1, k = c(10, h - S), B[Y] = I > 0 ? (X / c(10, R - I) % c(10, I) | 0) * k : 0), q) for (; ; ) if (Y == 0) {
        (B[0] += k) == v && (B[0] = 1, ++b.e);
        break;
      } else {
        if (B[Y] += k, B[Y] != v) break;
        B[Y--] = 0, k = 1;
      }
      for (S = B.length; B[--S] === 0; ) B.pop();
      if (a && (b.e > g || b.e < -g)) throw Error(u + j(b));
      return b;
    }
    function $(b, w) {
      var E, S, I, k, R, z, q, X, Y, B, V = b.constructor, Q = V.precision;
      if (!b.s || !w.s)
        return w.s ? w.s = -w.s : w = new V(b), a ? L(w, Q) : w;
      if (q = b.d, B = w.d, S = w.e, X = b.e, q = q.slice(), R = X - S, R) {
        for (Y = R < 0, Y ? (E = q, R = -R, z = B.length) : (E = B, S = X, z = q.length), I = Math.max(Math.ceil(Q / h), z) + 2, R > I && (R = I, E.length = 1), E.reverse(), I = R; I--; ) E.push(0);
        E.reverse();
      } else {
        for (I = q.length, z = B.length, Y = I < z, Y && (z = I), I = 0; I < z; I++) if (q[I] != B[I]) {
          Y = q[I] < B[I];
          break;
        }
        R = 0;
      }
      for (Y && (E = q, q = B, B = E, w.s = -w.s), z = q.length, I = B.length - z; I > 0; --I) q[z++] = 0;
      for (I = B.length; I > R; ) {
        if (q[--I] < B[I]) {
          for (k = I; k && q[--k] === 0; ) q[k] = v - 1;
          --q[k], q[I] += v;
        }
        q[I] -= B[I];
      }
      for (; q[--z] === 0; ) q.pop();
      for (; q[0] === 0; q.shift()) --S;
      return q[0] ? (w.d = q, w.e = S, a ? L(w, Q) : w) : new V(0);
    }
    function W(b, w, E) {
      var S, I = j(b), k = P(b.d), R = k.length;
      return w ? (E && (S = E - R) > 0 ? k = k.charAt(0) + "." + k.slice(1) + M(S) : R > 1 && (k = k.charAt(0) + "." + k.slice(1)), k = k + (I < 0 ? "e" : "e+") + I) : I < 0 ? (k = "0." + M(-I - 1) + k, E && (S = E - R) > 0 && (k += M(S))) : I >= R ? (k += M(I + 1 - R), E && (S = E - I - 1) > 0 && (k = k + "." + M(S))) : ((S = I + 1) < R && (k = k.slice(0, S) + "." + k.slice(S)), E && (S = E - R) > 0 && (I + 1 === R && (k += "."), k += M(S))), b.s < 0 ? "-" + k : k;
    }
    function N(b, w) {
      if (b.length > w)
        return b.length = w, !0;
    }
    function U(b) {
      var w, E, S;
      function I(k) {
        var R = this;
        if (!(R instanceof I)) return new I(k);
        if (R.constructor = I, k instanceof I) {
          R.s = k.s, R.e = k.e, R.d = (k = k.d) ? k.slice() : k;
          return;
        }
        if (typeof k == "number") {
          if (k * 0 !== 0) throw Error(l + k);
          if (k > 0) R.s = 1;
          else if (k < 0)
            k = -k, R.s = -1;
          else {
            R.s = 0, R.e = 0, R.d = [0];
            return;
          }
          if (k === ~~k && k < 1e7) {
            R.e = 0, R.d = [k];
            return;
          }
          return D(R, k.toString());
        } else if (typeof k != "string") throw Error(l + k);
        if (k.charCodeAt(0) === 45 ? (k = k.slice(1), R.s = -1) : R.s = 1, f.test(k)) D(R, k);
        else throw Error(l + k);
      }
      if (I.prototype = p, I.ROUND_UP = 0, I.ROUND_DOWN = 1, I.ROUND_CEIL = 2, I.ROUND_FLOOR = 3, I.ROUND_HALF_UP = 4, I.ROUND_HALF_DOWN = 5, I.ROUND_HALF_EVEN = 6, I.ROUND_HALF_CEIL = 7, I.ROUND_HALF_FLOOR = 8, I.clone = U, I.config = I.set = K, b === void 0 && (b = {}), b)
        for (S = [
          "precision",
          "rounding",
          "toExpNeg",
          "toExpPos",
          "LN10"
        ], w = 0; w < S.length; ) b.hasOwnProperty(E = S[w++]) || (b[E] = this[E]);
      return I.config(b), I;
    }
    function K(b) {
      if (!b || typeof b != "object") throw Error(o + "Object expected");
      var w, E, S, I = [
        "precision",
        1,
        n,
        "rounding",
        0,
        8,
        "toExpNeg",
        -1 / 0,
        0,
        "toExpPos",
        0,
        1 / 0
      ];
      for (w = 0; w < I.length; w += 3) if ((S = b[E = I[w]]) !== void 0) if (s(S) === S && S >= I[w + 1] && S <= I[w + 2]) this[E] = S;
      else throw Error(l + E + ": " + S);
      if ((S = b[E = "LN10"]) !== void 0) if (S == Math.LN10) this[E] = new this(S);
      else throw Error(l + E + ": " + S);
      return this;
    }
    i = U(i), i.default = i.Decimal = i, d = new i(1), typeof define == "function" && define.amd ? define(function() {
      return i;
    }) : typeof t < "u" && t.exports ? t.exports = i : (r || (r = typeof self < "u" && self && self.self == self ? self : Function("return this")()), r.Decimal = i);
  })(e);
})), le = /* @__PURE__ */ Mt(_S());
function Uy(e) {
  var t;
  return e === 0 ? t = 1 : t = Math.floor(new le.default(e).abs().log(10).toNumber()) + 1, t;
}
function qy(e, t, r) {
  for (var n = new le.default(e), i = 0, a = []; n.lt(t) && i < 1e5; )
    a.push(n.toNumber()), n = n.add(r), i++;
  return a;
}
var Hy = (e) => {
  var [t, r] = e, [n, i] = [t, r];
  return t > r && ([n, i] = [r, t]), [n, i];
}, Zs = (e, t, r) => {
  if (e.lte(0)) return new le.default(0);
  var n = Uy(e.toNumber()), i = new le.default(10).pow(n), a = e.div(i), o = n !== 1 ? 0.05 : 0.1, l = new le.default(Math.ceil(a.div(o).toNumber())).add(r).mul(o).mul(i);
  return t ? new le.default(l.toNumber()) : new le.default(Math.ceil(l.toNumber()));
}, Vy = (e, t, r) => {
  var n;
  if (e.lte(0)) return new le.default(0);
  var i = [
    1,
    2,
    2.5,
    5
  ], a = e.toNumber(), o = Math.floor(new le.default(a).abs().log(10).toNumber()), l = new le.default(10).pow(o), u = e.div(l).toNumber(), s = i.findIndex((d) => d >= u - 1e-10);
  if (s === -1 && (l = l.mul(10), s = 0), s += r, s >= i.length) {
    var c = Math.floor(s / i.length);
    s %= i.length, l = l.mul(new le.default(10).pow(c));
  }
  var f = new le.default((n = i[s]) !== null && n !== void 0 ? n : 1).mul(l);
  return t ? f : new le.default(Math.ceil(f.toNumber()));
}, PS = (e, t, r) => {
  var n = new le.default(1), i = new le.default(e);
  if (!i.isint() && r) {
    var a = Math.abs(e);
    a < 1 ? (n = new le.default(10).pow(Uy(e) - 1), i = new le.default(Math.floor(i.div(n).toNumber())).mul(n)) : a > 1 && (i = new le.default(Math.floor(e)));
  } else e === 0 ? i = new le.default(Math.floor((t - 1) / 2)) : r || (i = new le.default(Math.floor(e)));
  for (var o = Math.floor((t - 1) / 2), l = [], u = 0; u < t; u++) l.push(i.add(new le.default(u - o).mul(n)).toNumber());
  return l;
}, Yy = function(t, r, n, i) {
  var a = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : 0, o = arguments.length > 5 && arguments[5] !== void 0 ? arguments[5] : Zs;
  if (!Number.isFinite((r - t) / (n - 1))) return {
    step: new le.default(0),
    tickMin: new le.default(0),
    tickMax: new le.default(0)
  };
  var l = o(new le.default(r).sub(t).div(n - 1), i, a), u;
  t <= 0 && r >= 0 ? u = new le.default(0) : (u = new le.default(t).add(r).div(2), u = u.sub(new le.default(u).mod(l)));
  var s = Math.ceil(u.sub(t).div(l).toNumber()), c = Math.ceil(new le.default(r).sub(u).div(l).toNumber()), f = s + c + 1;
  return f > n ? Yy(t, r, n, i, a + 1, o) : (f < n && (c = r > 0 ? c + (n - f) : c, s = r > 0 ? s : s + (n - f)), {
    step: l,
    tickMin: u.sub(new le.default(s).mul(l)),
    tickMax: u.add(new le.default(c).mul(l))
  });
}, av = function(t) {
  var [r, n] = t, i = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 6, a = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0, o = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : "auto", l = Math.max(i, 2), [u, s] = Hy([r, n]);
  if (u === -1 / 0 || s === 1 / 0) {
    var c = s === 1 / 0 ? [u, ...Array(i - 1).fill(1 / 0)] : [...Array(i - 1).fill(-1 / 0), s];
    return r > n ? c.reverse() : c;
  }
  if (u === s) return PS(u, i, a);
  var { step: f, tickMin: d, tickMax: v } = Yy(u, s, l, a, 0, o === "snap125" ? Vy : Zs), h = qy(d, v.add(new le.default(0.1).mul(f)), f);
  return r > n ? h.reverse() : h;
}, ov = function(t, r) {
  var [n, i] = t, a = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0, o = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : "auto", [l, u] = Hy([n, i]);
  if (l === -1 / 0 || u === 1 / 0) return [n, i];
  if (l === u) return [l];
  var s = o === "snap125" ? Vy : Zs, c = Math.max(r, 2), f = s(new le.default(u).sub(l).div(c - 1), a, 0), d = [...qy(new le.default(l), new le.default(u), f), u];
  return a === !1 && (d = d.map((v) => Math.round(v))), n > i ? d.reverse() : d;
}, Gy = (e) => e.rootProps.maxBarSize, OS = (e) => e.rootProps.barGap, Xy = (e) => e.rootProps.barCategoryGap, AS = (e) => e.rootProps.barSize, Ki = (e) => e.rootProps.stackOffset, Zy = (e) => e.rootProps.reverseStackOrder, Qs = (e) => e.options.chartName, Js = (e) => e.rootProps.syncId, Qy = (e) => e.rootProps.syncMethod, ec = (e) => e.options.eventEmitter, SS = (e) => e.rootProps.baseValue, we = {
  grid: -100,
  barBackground: -50,
  area: 100,
  cursorRectangle: 200,
  bar: 300,
  line: 400,
  axis: 500,
  scatter: 600,
  activeBar: 1e3,
  cursorLine: 1100,
  activeDot: 1200,
  label: 2e3
}, br = {
  allowDecimals: !1,
  allowDuplicatedCategory: !0,
  allowDataOverflow: !1,
  angle: 0,
  angleAxisId: 0,
  axisLine: !0,
  axisLineType: "polygon",
  cx: 0,
  cy: 0,
  hide: !1,
  includeHidden: !1,
  label: !1,
  niceTicks: "auto",
  orientation: "outer",
  reversed: !1,
  scale: "auto",
  tick: !0,
  tickLine: !0,
  tickSize: 8,
  type: "auto",
  zIndex: we.axis
}, Ot = {
  allowDataOverflow: !1,
  allowDecimals: !1,
  allowDuplicatedCategory: !0,
  angle: 0,
  axisLine: !0,
  includeHidden: !1,
  hide: !1,
  niceTicks: "auto",
  label: !1,
  orientation: "right",
  radiusAxisId: 0,
  reversed: !1,
  scale: "auto",
  stroke: "#ccc",
  tick: !0,
  tickCount: 5,
  tickLine: !0,
  type: "auto",
  zIndex: we.axis
}, sl = (e, t) => {
  if (!(!e || !t))
    return e != null && e.reversed ? [t[1], t[0]] : t;
};
function Wn(e, t, r) {
  if (r !== "auto") return r;
  if (e != null)
    return wt(e, t) ? "category" : "number";
}
function lv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function oo(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? lv(Object(r), !0).forEach(function(n) {
      ES(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : lv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function ES(e, t, r) {
  return (t = kS(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function kS(e) {
  var t = jS(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function jS(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var uv = {
  allowDataOverflow: br.allowDataOverflow,
  allowDecimals: br.allowDecimals,
  allowDuplicatedCategory: !1,
  dataKey: void 0,
  domain: void 0,
  id: br.angleAxisId,
  includeHidden: !1,
  name: void 0,
  reversed: br.reversed,
  scale: br.scale,
  tick: br.tick,
  tickCount: void 0,
  ticks: void 0,
  type: br.type,
  unit: void 0,
  niceTicks: "auto"
}, sv = {
  allowDataOverflow: Ot.allowDataOverflow,
  allowDecimals: Ot.allowDecimals,
  allowDuplicatedCategory: Ot.allowDuplicatedCategory,
  dataKey: void 0,
  domain: void 0,
  id: Ot.radiusAxisId,
  includeHidden: Ot.includeHidden,
  name: void 0,
  reversed: Ot.reversed,
  scale: Ot.scale,
  tick: Ot.tick,
  tickCount: Ot.tickCount,
  ticks: void 0,
  type: Ot.type,
  unit: void 0,
  niceTicks: "auto"
}, IS = (e, t) => {
  if (t != null)
    return e.polarAxis.angleAxis[t];
}, Un = C([IS, Ys], (e, t) => {
  var r;
  if (e != null) return e;
  var n = (r = Wn(t, "angleAxis", uv.type)) !== null && r !== void 0 ? r : "category";
  return oo(oo({}, uv), {}, { type: n });
}), CS = (e, t) => e.polarAxis.radiusAxis[t], Wi = C([CS, Ys], (e, t) => {
  var r;
  if (e != null) return e;
  var n = (r = Wn(t, "radiusAxis", sv.type)) !== null && r !== void 0 ? r : "category";
  return oo(oo({}, sv), {}, { type: n });
}), cl = (e) => e.polarOptions, tc = C([
  dr,
  vr,
  Ne
], Ly), Jy = C([cl, tc], (e, t) => {
  if (e != null)
    return Xe(e.innerRadius, t, 0);
}), eg = C([cl, tc], (e, t) => {
  if (e != null)
    return Xe(e.outerRadius, t, t * 0.8);
}), TS = (e) => {
  if (e == null) return [0, 0];
  var { startAngle: t, endAngle: r } = e;
  return [t, r];
}, tg = C([cl], TS), MS = C([Un, tg], sl), rg = C([
  tc,
  Jy,
  eg
], (e, t, r) => {
  if (!(e == null || t == null || r == null))
    return [t, r];
}), DS = C([Wi, rg], sl), qn = C([
  oe,
  cl,
  Jy,
  eg,
  dr,
  vr
], (e, t, r, n, i, a) => {
  if (!(e !== "centric" && e !== "radial" || t == null || r == null || n == null)) {
    var { cx: o, cy: l, startAngle: u, endAngle: s } = t;
    return {
      cx: Xe(o, i, i / 2),
      cy: Xe(l, a, a / 2),
      innerRadius: r,
      outerRadius: n,
      startAngle: u,
      endAngle: s,
      clockWise: !1
    };
  }
}), ye = (e, t) => t, Ui = (e, t, r) => r;
function fl(e) {
  return e?.id;
}
function ng(e, t, r) {
  var { chartData: n = [] } = t, { allowDuplicatedCategory: i, dataKey: a } = r, o = /* @__PURE__ */ new Map();
  return e.forEach((l) => {
    var u, s = (u = l.data) !== null && u !== void 0 ? u : n;
    if (!(s == null || s.length === 0)) {
      var c = fl(l);
      s.forEach((f, d) => {
        var v = a == null || i ? d : String(se(f, a, null)), h = se(f, l.dataKey, 0), m;
        o.has(v) ? m = o.get(v) : m = {}, Object.assign(m, { [c]: h }), o.set(v, m);
      });
    }
  }), Array.from(o.values());
}
function dl(e) {
  return "stackId" in e && e.stackId != null && e.dataKey != null;
}
var vl = (e, t) => e === t ? !0 : e == null || t == null ? !1 : e[0] === t[0] && e[1] === t[1];
function hl(e, t) {
  return Array.isArray(e) && Array.isArray(t) && e.length === 0 && t.length === 0 ? !0 : e === t;
}
function NS(e, t) {
  if (e.length === t.length) {
    for (var r = 0; r < e.length; r++) if (e[r] !== t[r]) return !1;
    return !0;
  }
  return !1;
}
var Fe = (e) => {
  var t = oe(e);
  return t === "horizontal" ? "xAxis" : t === "vertical" ? "yAxis" : t === "centric" ? "angleAxis" : "radiusAxis";
}, Hn = (e) => e.tooltip.settings.axisId;
function pl(e) {
  if (e != null) {
    var t = e.ticks, r = e.bandwidth, n = e.range(), i = [Math.min(...n), Math.max(...n)];
    return {
      domain: () => e.domain(),
      range: (function(a) {
        function o() {
          return a.apply(this, arguments);
        }
        return o.toString = function() {
          return a.toString();
        }, o;
      })(() => i),
      rangeMin: () => i[0],
      rangeMax: () => i[1],
      isInRange(a) {
        var o = i[0], l = i[1];
        return o <= l ? a >= o && a <= l : a >= l && a <= o;
      },
      bandwidth: r ? () => r.call(e) : void 0,
      ticks: t ? (a) => t.call(e, a) : void 0,
      map: (a, o) => {
        var l = e(a);
        if (l != null) {
          if (e.bandwidth && o !== null && o !== void 0 && o.position) {
            var u = e.bandwidth();
            switch (o.position) {
              case "middle":
                l += u / 2;
                break;
              case "end":
                l += u;
                break;
              default:
                break;
            }
          }
          return l;
        }
      }
    };
  }
}
var ig = (e, t) => {
  if (t != null)
    switch (e) {
      case "linear":
        if (!Ft(t)) {
          for (var r, n, i = 0; i < t.length; i++) {
            var a = t[i];
            ae(a) && ((r === void 0 || a < r) && (r = a), (n === void 0 || a > n) && (n = a));
          }
          return r !== void 0 && n !== void 0 ? [r, n] : void 0;
        }
        return t;
      default:
        return t;
    }
};
function Or(e, t) {
  return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function $S(e, t) {
  return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function rc(e) {
  let t, r, n;
  e.length !== 2 ? (t = Or, r = (l, u) => Or(e(l), u), n = (l, u) => e(l) - u) : (t = e === Or || e === $S ? e : LS, r = e, n = e);
  function i(l, u, s = 0, c = l.length) {
    if (s < c) {
      if (t(u, u) !== 0) return c;
      do {
        const f = s + c >>> 1;
        r(l[f], u) < 0 ? s = f + 1 : c = f;
      } while (s < c);
    }
    return s;
  }
  function a(l, u, s = 0, c = l.length) {
    if (s < c) {
      if (t(u, u) !== 0) return c;
      do {
        const f = s + c >>> 1;
        r(l[f], u) <= 0 ? s = f + 1 : c = f;
      } while (s < c);
    }
    return s;
  }
  function o(l, u, s = 0, c = l.length) {
    const f = i(l, u, s, c - 1);
    return f > s && n(l[f - 1], u) > -n(l[f], u) ? f - 1 : f;
  }
  return {
    left: i,
    center: o,
    right: a
  };
}
function LS() {
  return 0;
}
function ag(e) {
  return e === null ? NaN : +e;
}
function* RS(e, t) {
  if (t === void 0)
    for (let r of e) r != null && (r = +r) >= r && (yield r);
  else {
    let r = -1;
    for (let n of e) (n = t(n, ++r, e)) != null && (n = +n) >= n && (yield n);
  }
}
var og = rc(Or), qi = og.right, eF = og.left, tF = rc(ag).center, cv = class extends Map {
  constructor(e, t = FS) {
    if (super(), Object.defineProperties(this, {
      _intern: { value: /* @__PURE__ */ new Map() },
      _key: { value: t }
    }), e != null) for (const [r, n] of e) this.set(r, n);
  }
  get(e) {
    return super.get(fv(this, e));
  }
  has(e) {
    return super.has(fv(this, e));
  }
  set(e, t) {
    return super.set(BS(this, e), t);
  }
  delete(e) {
    return super.delete(zS(this, e));
  }
};
function fv({ _intern: e, _key: t }, r) {
  const n = t(r);
  return e.has(n) ? e.get(n) : r;
}
function BS({ _intern: e, _key: t }, r) {
  const n = t(r);
  return e.has(n) ? e.get(n) : (e.set(n, r), r);
}
function zS({ _intern: e, _key: t }, r) {
  const n = t(r);
  return e.has(n) && (r = e.get(n), e.delete(n)), r;
}
function FS(e) {
  return e !== null && typeof e == "object" ? e.valueOf() : e;
}
function KS(e = Or) {
  if (e === Or) return lg;
  if (typeof e != "function") throw new TypeError("compare is not a function");
  return (t, r) => {
    const n = e(t, r);
    return n || n === 0 ? n : (e(r, r) === 0) - (e(t, t) === 0);
  };
}
function lg(e, t) {
  return (e == null || !(e >= e)) - (t == null || !(t >= t)) || (e < t ? -1 : e > t ? 1 : 0);
}
var WS = Math.sqrt(50), US = Math.sqrt(10), qS = Math.sqrt(2);
function lo(e, t, r) {
  const n = (t - e) / Math.max(0, r), i = Math.floor(Math.log10(n)), a = n / Math.pow(10, i), o = a >= WS ? 10 : a >= US ? 5 : a >= qS ? 2 : 1;
  let l, u, s;
  return i < 0 ? (s = Math.pow(10, -i) / o, l = Math.round(e * s), u = Math.round(t * s), l / s < e && ++l, u / s > t && --u, s = -s) : (s = Math.pow(10, i) * o, l = Math.round(e / s), u = Math.round(t / s), l * s < e && ++l, u * s > t && --u), u < l && 0.5 <= r && r < 2 ? lo(e, t, r * 2) : [
    l,
    u,
    s
  ];
}
function Yu(e, t, r) {
  if (t = +t, e = +e, r = +r, !(r > 0)) return [];
  if (e === t) return [e];
  const n = t < e, [i, a, o] = n ? lo(t, e, r) : lo(e, t, r);
  if (!(a >= i)) return [];
  const l = a - i + 1, u = new Array(l);
  if (n) if (o < 0) for (let s = 0; s < l; ++s) u[s] = (a - s) / -o;
  else for (let s = 0; s < l; ++s) u[s] = (a - s) * o;
  else if (o < 0) for (let s = 0; s < l; ++s) u[s] = (i + s) / -o;
  else for (let s = 0; s < l; ++s) u[s] = (i + s) * o;
  return u;
}
function Gu(e, t, r) {
  return t = +t, e = +e, r = +r, lo(e, t, r)[2];
}
function Xu(e, t, r) {
  t = +t, e = +e, r = +r;
  const n = t < e, i = n ? Gu(t, e, r) : Gu(e, t, r);
  return (n ? -1 : 1) * (i < 0 ? 1 / -i : i);
}
function dv(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r < n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r < i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function vv(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r > n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r > i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function ug(e, t, r = 0, n = 1 / 0, i) {
  if (t = Math.floor(t), r = Math.floor(Math.max(0, r)), n = Math.floor(Math.min(e.length - 1, n)), !(r <= t && t <= n)) return e;
  for (i = i === void 0 ? lg : KS(i); n > r; ) {
    if (n - r > 600) {
      const u = n - r + 1, s = t - r + 1, c = Math.log(u), f = 0.5 * Math.exp(2 * c / 3), d = 0.5 * Math.sqrt(c * f * (u - f) / u) * (s - u / 2 < 0 ? -1 : 1), v = Math.max(r, Math.floor(t - s * f / u + d)), h = Math.min(n, Math.floor(t + (u - s) * f / u + d));
      ug(e, t, v, h, i);
    }
    const a = e[t];
    let o = r, l = n;
    for (ii(e, r, t), i(e[n], a) > 0 && ii(e, r, n); o < l; ) {
      for (ii(e, o, l), ++o, --l; i(e[o], a) < 0; ) ++o;
      for (; i(e[l], a) > 0; ) --l;
    }
    i(e[r], a) === 0 ? ii(e, r, l) : (++l, ii(e, l, n)), l <= t && (r = l + 1), t <= l && (n = l - 1);
  }
  return e;
}
function ii(e, t, r) {
  const n = e[t];
  e[t] = e[r], e[r] = n;
}
function HS(e, t, r) {
  if (e = Float64Array.from(RS(e, r)), !(!(n = e.length) || isNaN(t = +t))) {
    if (t <= 0 || n < 2) return vv(e);
    if (t >= 1) return dv(e);
    var n, i = (n - 1) * t, a = Math.floor(i), o = dv(ug(e, a).subarray(0, a + 1));
    return o + (vv(e.subarray(a + 1)) - o) * (i - a);
  }
}
function VS(e, t, r = ag) {
  if (!(!(n = e.length) || isNaN(t = +t))) {
    if (t <= 0 || n < 2) return +r(e[0], 0, e);
    if (t >= 1) return +r(e[n - 1], n - 1, e);
    var n, i = (n - 1) * t, a = Math.floor(i), o = +r(e[a], a, e);
    return o + (+r(e[a + 1], a + 1, e) - o) * (i - a);
  }
}
function YS(e, t, r) {
  e = +e, t = +t, r = (i = arguments.length) < 2 ? (t = e, e = 0, 1) : i < 3 ? 1 : +r;
  for (var n = -1, i = Math.max(0, Math.ceil((t - e) / r)) | 0, a = new Array(i); ++n < i; ) a[n] = e + n * r;
  return a;
}
function xt(e, t) {
  switch (arguments.length) {
    case 0:
      break;
    case 1:
      this.range(e);
      break;
    default:
      this.range(t).domain(e);
      break;
  }
  return this;
}
function hr(e, t) {
  switch (arguments.length) {
    case 0:
      break;
    case 1:
      typeof e == "function" ? this.interpolator(e) : this.range(e);
      break;
    default:
      this.domain(e), typeof t == "function" ? this.interpolator(t) : this.range(t);
      break;
  }
  return this;
}
var Zu = /* @__PURE__ */ Symbol("implicit");
function nc() {
  var e = new cv(), t = [], r = [], n = Zu;
  function i(a) {
    let o = e.get(a);
    if (o === void 0) {
      if (n !== Zu) return n;
      e.set(a, o = t.push(a) - 1);
    }
    return r[o % r.length];
  }
  return i.domain = function(a) {
    if (!arguments.length) return t.slice();
    t = [], e = new cv();
    for (const o of a)
      e.has(o) || e.set(o, t.push(o) - 1);
    return i;
  }, i.range = function(a) {
    return arguments.length ? (r = Array.from(a), i) : r.slice();
  }, i.unknown = function(a) {
    return arguments.length ? (n = a, i) : n;
  }, i.copy = function() {
    return nc(t, r).unknown(n);
  }, xt.apply(i, arguments), i;
}
function ic() {
  var e = nc().unknown(void 0), t = e.domain, r = e.range, n = 0, i = 1, a, o, l = !1, u = 0, s = 0, c = 0.5;
  delete e.unknown;
  function f() {
    var d = t().length, v = i < n, h = v ? i : n, m = v ? n : i;
    a = (m - h) / Math.max(1, d - u + s * 2), l && (a = Math.floor(a)), h += (m - h - a * (d - u)) * c, o = a * (1 - u), l && (h = Math.round(h), o = Math.round(o));
    var g = YS(d).map(function(p) {
      return h + a * p;
    });
    return r(v ? g.reverse() : g);
  }
  return e.domain = function(d) {
    return arguments.length ? (t(d), f()) : t();
  }, e.range = function(d) {
    return arguments.length ? ([n, i] = d, n = +n, i = +i, f()) : [n, i];
  }, e.rangeRound = function(d) {
    return [n, i] = d, n = +n, i = +i, l = !0, f();
  }, e.bandwidth = function() {
    return o;
  }, e.step = function() {
    return a;
  }, e.round = function(d) {
    return arguments.length ? (l = !!d, f()) : l;
  }, e.padding = function(d) {
    return arguments.length ? (u = Math.min(1, s = +d), f()) : u;
  }, e.paddingInner = function(d) {
    return arguments.length ? (u = Math.min(1, d), f()) : u;
  }, e.paddingOuter = function(d) {
    return arguments.length ? (s = +d, f()) : s;
  }, e.align = function(d) {
    return arguments.length ? (c = Math.max(0, Math.min(1, d)), f()) : c;
  }, e.copy = function() {
    return ic(t(), [n, i]).round(l).paddingInner(u).paddingOuter(s).align(c);
  }, xt.apply(f(), arguments);
}
function sg(e) {
  var t = e.copy;
  return e.padding = e.paddingOuter, delete e.paddingInner, delete e.paddingOuter, e.copy = function() {
    return sg(t());
  }, e;
}
function GS() {
  return sg(ic.apply(null, arguments).paddingInner(1));
}
function Hi(e, t, r) {
  e.prototype = t.prototype = r, r.constructor = e;
}
function ml(e, t) {
  var r = Object.create(e.prototype);
  for (var n in t) r[n] = t[n];
  return r;
}
function un() {
}
var Ei = 0.7, uo = 1 / Ei, kn = "\\s*([+-]?\\d+)\\s*", ki = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", Kt = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", XS = /^#([0-9a-f]{3,8})$/, ZS = new RegExp(`^rgb\\(${kn},${kn},${kn}\\)$`), QS = new RegExp(`^rgb\\(${Kt},${Kt},${Kt}\\)$`), JS = new RegExp(`^rgba\\(${kn},${kn},${kn},${ki}\\)$`), eE = new RegExp(`^rgba\\(${Kt},${Kt},${Kt},${ki}\\)$`), tE = new RegExp(`^hsl\\(${ki},${Kt},${Kt}\\)$`), rE = new RegExp(`^hsla\\(${ki},${Kt},${Kt},${ki}\\)$`), hv = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};
Hi(un, ji, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: pv,
  formatHex: pv,
  formatHex8: nE,
  formatHsl: iE,
  formatRgb: mv,
  toString: mv
});
function pv() {
  return this.rgb().formatHex();
}
function nE() {
  return this.rgb().formatHex8();
}
function iE() {
  return fg(this).formatHsl();
}
function mv() {
  return this.rgb().formatRgb();
}
function ji(e) {
  var t, r;
  return e = (e + "").trim().toLowerCase(), (t = XS.exec(e)) ? (r = t[1].length, t = parseInt(t[1], 16), r === 6 ? yv(t) : r === 3 ? new Ge(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : r === 8 ? ba(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : r === 4 ? ba(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = ZS.exec(e)) ? new Ge(t[1], t[2], t[3], 1) : (t = QS.exec(e)) ? new Ge(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = JS.exec(e)) ? ba(t[1], t[2], t[3], t[4]) : (t = eE.exec(e)) ? ba(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = tE.exec(e)) ? wv(t[1], t[2] / 100, t[3] / 100, 1) : (t = rE.exec(e)) ? wv(t[1], t[2] / 100, t[3] / 100, t[4]) : hv.hasOwnProperty(e) ? yv(hv[e]) : e === "transparent" ? new Ge(NaN, NaN, NaN, 0) : null;
}
function yv(e) {
  return new Ge(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function ba(e, t, r, n) {
  return n <= 0 && (e = t = r = NaN), new Ge(e, t, r, n);
}
function cg(e) {
  return e instanceof un || (e = ji(e)), e ? (e = e.rgb(), new Ge(e.r, e.g, e.b, e.opacity)) : new Ge();
}
function so(e, t, r, n) {
  return arguments.length === 1 ? cg(e) : new Ge(e, t, r, n ?? 1);
}
function Ge(e, t, r, n) {
  this.r = +e, this.g = +t, this.b = +r, this.opacity = +n;
}
Hi(Ge, so, ml(un, {
  brighter(e) {
    return e = e == null ? uo : Math.pow(uo, e), new Ge(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? Ei : Math.pow(Ei, e), new Ge(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new Ge(Hr(this.r), Hr(this.g), Hr(this.b), co(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: gv,
  formatHex: gv,
  formatHex8: aE,
  formatRgb: bv,
  toString: bv
}));
function gv() {
  return `#${Kr(this.r)}${Kr(this.g)}${Kr(this.b)}`;
}
function aE() {
  return `#${Kr(this.r)}${Kr(this.g)}${Kr(this.b)}${Kr((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function bv() {
  const e = co(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${Hr(this.r)}, ${Hr(this.g)}, ${Hr(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function co(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Hr(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Kr(e) {
  return e = Hr(e), (e < 16 ? "0" : "") + e.toString(16);
}
function wv(e, t, r, n) {
  return n <= 0 ? e = t = r = NaN : r <= 0 || r >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new kt(e, t, r, n);
}
function fg(e) {
  if (e instanceof kt) return new kt(e.h, e.s, e.l, e.opacity);
  if (e instanceof un || (e = ji(e)), !e) return new kt();
  if (e instanceof kt) return e;
  e = e.rgb();
  var t = e.r / 255, r = e.g / 255, n = e.b / 255, i = Math.min(t, r, n), a = Math.max(t, r, n), o = NaN, l = a - i, u = (a + i) / 2;
  return l ? (t === a ? o = (r - n) / l + (r < n) * 6 : r === a ? o = (n - t) / l + 2 : o = (t - r) / l + 4, l /= u < 0.5 ? a + i : 2 - a - i, o *= 60) : l = u > 0 && u < 1 ? 0 : o, new kt(o, l, u, e.opacity);
}
function oE(e, t, r, n) {
  return arguments.length === 1 ? fg(e) : new kt(e, t, r, n ?? 1);
}
function kt(e, t, r, n) {
  this.h = +e, this.s = +t, this.l = +r, this.opacity = +n;
}
Hi(kt, oE, ml(un, {
  brighter(e) {
    return e = e == null ? uo : Math.pow(uo, e), new kt(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? Ei : Math.pow(Ei, e), new kt(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, r = this.l, n = r + (r < 0.5 ? r : 1 - r) * t, i = 2 * r - n;
    return new Ge(Gl(e >= 240 ? e - 240 : e + 120, i, n), Gl(e, i, n), Gl(e < 120 ? e + 240 : e - 120, i, n), this.opacity);
  },
  clamp() {
    return new kt(xv(this.h), wa(this.s), wa(this.l), co(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = co(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${xv(this.h)}, ${wa(this.s) * 100}%, ${wa(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function xv(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function wa(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function Gl(e, t, r) {
  return (e < 60 ? t + (r - t) * e / 60 : e < 180 ? r : e < 240 ? t + (r - t) * (240 - e) / 60 : t) * 255;
}
var lE = Math.PI / 180, uE = 180 / Math.PI, fo = 18, dg = 0.96422, vg = 1, hg = 0.82521, pg = 4 / 29, jn = 6 / 29, mg = 3 * jn * jn, sE = jn * jn * jn;
function yg(e) {
  if (e instanceof Wt) return new Wt(e.l, e.a, e.b, e.opacity);
  if (e instanceof nr) return gg(e);
  e instanceof Ge || (e = cg(e));
  var t = Jl(e.r), r = Jl(e.g), n = Jl(e.b), i = Xl((0.2225045 * t + 0.7168786 * r + 0.0606169 * n) / vg), a, o;
  return t === r && r === n ? a = o = i : (a = Xl((0.4360747 * t + 0.3850649 * r + 0.1430804 * n) / dg), o = Xl((0.0139322 * t + 0.0971045 * r + 0.7141733 * n) / hg)), new Wt(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity);
}
function cE(e, t, r, n) {
  return arguments.length === 1 ? yg(e) : new Wt(e, t, r, n ?? 1);
}
function Wt(e, t, r, n) {
  this.l = +e, this.a = +t, this.b = +r, this.opacity = +n;
}
Hi(Wt, cE, ml(un, {
  brighter(e) {
    return new Wt(this.l + fo * (e ?? 1), this.a, this.b, this.opacity);
  },
  darker(e) {
    return new Wt(this.l - fo * (e ?? 1), this.a, this.b, this.opacity);
  },
  rgb() {
    var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, r = isNaN(this.b) ? e : e - this.b / 200;
    return t = dg * Zl(t), e = vg * Zl(e), r = hg * Zl(r), new Ge(Ql(3.1338561 * t - 1.6168667 * e - 0.4906146 * r), Ql(-0.9787684 * t + 1.9161415 * e + 0.033454 * r), Ql(0.0719453 * t - 0.2289914 * e + 1.4052427 * r), this.opacity);
  }
}));
function Xl(e) {
  return e > sE ? Math.pow(e, 1 / 3) : e / mg + pg;
}
function Zl(e) {
  return e > jn ? e * e * e : mg * (e - pg);
}
function Ql(e) {
  return 255 * (e <= 31308e-7 ? 12.92 * e : 1.055 * Math.pow(e, 1 / 2.4) - 0.055);
}
function Jl(e) {
  return (e /= 255) <= 0.04045 ? e / 12.92 : Math.pow((e + 0.055) / 1.055, 2.4);
}
function fE(e) {
  if (e instanceof nr) return new nr(e.h, e.c, e.l, e.opacity);
  if (e instanceof Wt || (e = yg(e)), e.a === 0 && e.b === 0) return new nr(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
  var t = Math.atan2(e.b, e.a) * uE;
  return new nr(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function Qu(e, t, r, n) {
  return arguments.length === 1 ? fE(e) : new nr(e, t, r, n ?? 1);
}
function nr(e, t, r, n) {
  this.h = +e, this.c = +t, this.l = +r, this.opacity = +n;
}
function gg(e) {
  if (isNaN(e.h)) return new Wt(e.l, 0, 0, e.opacity);
  var t = e.h * lE;
  return new Wt(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
Hi(nr, Qu, ml(un, {
  brighter(e) {
    return new nr(this.h, this.c, this.l + fo * (e ?? 1), this.opacity);
  },
  darker(e) {
    return new nr(this.h, this.c, this.l - fo * (e ?? 1), this.opacity);
  },
  rgb() {
    return gg(this).rgb();
  }
}));
function bg(e, t, r, n, i) {
  var a = e * e, o = a * e;
  return ((1 - 3 * e + 3 * a - o) * t + (4 - 6 * a + 3 * o) * r + (1 + 3 * e + 3 * a - 3 * o) * n + o * i) / 6;
}
function dE(e) {
  var t = e.length - 1;
  return function(r) {
    var n = r <= 0 ? r = 0 : r >= 1 ? (r = 1, t - 1) : Math.floor(r * t), i = e[n], a = e[n + 1], o = n > 0 ? e[n - 1] : 2 * i - a, l = n < t - 1 ? e[n + 2] : 2 * a - i;
    return bg((r - n / t) * t, o, i, a, l);
  };
}
function vE(e) {
  var t = e.length;
  return function(r) {
    var n = Math.floor(((r %= 1) < 0 ? ++r : r) * t), i = e[(n + t - 1) % t], a = e[n % t], o = e[(n + 1) % t], l = e[(n + 2) % t];
    return bg((r - n / t) * t, i, a, o, l);
  };
}
var yl = (e) => () => e;
function wg(e, t) {
  return function(r) {
    return e + r * t;
  };
}
function hE(e, t, r) {
  return e = Math.pow(e, r), t = Math.pow(t, r) - e, r = 1 / r, function(n) {
    return Math.pow(e + n * t, r);
  };
}
function pE(e, t) {
  var r = t - e;
  return r ? wg(e, r > 180 || r < -180 ? r - 360 * Math.round(r / 360) : r) : yl(isNaN(e) ? t : e);
}
function mE(e) {
  return (e = +e) == 1 ? In : function(t, r) {
    return r - t ? hE(t, r, e) : yl(isNaN(t) ? r : t);
  };
}
function In(e, t) {
  var r = t - e;
  return r ? wg(e, r) : yl(isNaN(e) ? t : e);
}
var _v = (function e(t) {
  var r = mE(t);
  function n(i, a) {
    var o = r((i = so(i)).r, (a = so(a)).r), l = r(i.g, a.g), u = r(i.b, a.b), s = In(i.opacity, a.opacity);
    return function(c) {
      return i.r = o(c), i.g = l(c), i.b = u(c), i.opacity = s(c), i + "";
    };
  }
  return n.gamma = e, n;
})(1);
function xg(e) {
  return function(t) {
    var r = t.length, n = new Array(r), i = new Array(r), a = new Array(r), o, l;
    for (o = 0; o < r; ++o)
      l = so(t[o]), n[o] = l.r || 0, i[o] = l.g || 0, a[o] = l.b || 0;
    return n = e(n), i = e(i), a = e(a), l.opacity = 1, function(u) {
      return l.r = n(u), l.g = i(u), l.b = a(u), l + "";
    };
  };
}
var rF = xg(dE), nF = xg(vE);
function yE(e, t) {
  t || (t = []);
  var r = e ? Math.min(t.length, e.length) : 0, n = t.slice(), i;
  return function(a) {
    for (i = 0; i < r; ++i) n[i] = e[i] * (1 - a) + t[i] * a;
    return n;
  };
}
function gE(e) {
  return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function bE(e, t) {
  var r = t ? t.length : 0, n = e ? Math.min(r, e.length) : 0, i = new Array(n), a = new Array(r), o;
  for (o = 0; o < n; ++o) i[o] = Vn(e[o], t[o]);
  for (; o < r; ++o) a[o] = t[o];
  return function(l) {
    for (o = 0; o < n; ++o) a[o] = i[o](l);
    return a;
  };
}
function wE(e, t) {
  var r = /* @__PURE__ */ new Date();
  return e = +e, t = +t, function(n) {
    return r.setTime(e * (1 - n) + t * n), r;
  };
}
function vo(e, t) {
  return e = +e, t = +t, function(r) {
    return e * (1 - r) + t * r;
  };
}
function xE(e, t) {
  var r = {}, n = {}, i;
  (e === null || typeof e != "object") && (e = {}), (t === null || typeof t != "object") && (t = {});
  for (i in t) i in e ? r[i] = Vn(e[i], t[i]) : n[i] = t[i];
  return function(a) {
    for (i in r) n[i] = r[i](a);
    return n;
  };
}
var Ju = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, eu = new RegExp(Ju.source, "g");
function _E(e) {
  return function() {
    return e;
  };
}
function PE(e) {
  return function(t) {
    return e(t) + "";
  };
}
function OE(e, t) {
  var r = Ju.lastIndex = eu.lastIndex = 0, n, i, a, o = -1, l = [], u = [];
  for (e = e + "", t = t + ""; (n = Ju.exec(e)) && (i = eu.exec(t)); )
    (a = i.index) > r && (a = t.slice(r, a), l[o] ? l[o] += a : l[++o] = a), (n = n[0]) === (i = i[0]) ? l[o] ? l[o] += i : l[++o] = i : (l[++o] = null, u.push({
      i: o,
      x: vo(n, i)
    })), r = eu.lastIndex;
  return r < t.length && (a = t.slice(r), l[o] ? l[o] += a : l[++o] = a), l.length < 2 ? u[0] ? PE(u[0].x) : _E(t) : (t = u.length, function(s) {
    for (var c = 0, f; c < t; ++c) l[(f = u[c]).i] = f.x(s);
    return l.join("");
  });
}
function Vn(e, t) {
  var r = typeof t, n;
  return t == null || r === "boolean" ? yl(t) : (r === "number" ? vo : r === "string" ? (n = ji(t)) ? (t = n, _v) : OE : t instanceof ji ? _v : t instanceof Date ? wE : gE(t) ? yE : Array.isArray(t) ? bE : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? xE : vo)(e, t);
}
function ac(e, t) {
  return e = +e, t = +t, function(r) {
    return Math.round(e * (1 - r) + t * r);
  };
}
function _g(e) {
  return function(t, r) {
    var n = e((t = Qu(t)).h, (r = Qu(r)).h), i = In(t.c, r.c), a = In(t.l, r.l), o = In(t.opacity, r.opacity);
    return function(l) {
      return t.h = n(l), t.c = i(l), t.l = a(l), t.opacity = o(l), t + "";
    };
  };
}
var iF = _g(pE), aF = _g(In);
function AE(e, t) {
  t === void 0 && (t = e, e = Vn);
  for (var r = 0, n = t.length - 1, i = t[0], a = new Array(n < 0 ? 0 : n); r < n; ) a[r] = e(i, i = t[++r]);
  return function(o) {
    var l = Math.max(0, Math.min(n - 1, Math.floor(o *= n)));
    return a[l](o - l);
  };
}
function SE(e) {
  return function() {
    return e;
  };
}
function ho(e) {
  return +e;
}
var Pv = [0, 1];
function et(e) {
  return e;
}
function es(e, t) {
  return (t -= e = +e) ? function(r) {
    return (r - e) / t;
  } : SE(isNaN(t) ? NaN : 0.5);
}
function EE(e, t) {
  var r;
  return e > t && (r = e, e = t, t = r), function(n) {
    return Math.max(e, Math.min(t, n));
  };
}
function kE(e, t, r) {
  var n = e[0], i = e[1], a = t[0], o = t[1];
  return i < n ? (n = es(i, n), a = r(o, a)) : (n = es(n, i), a = r(a, o)), function(l) {
    return a(n(l));
  };
}
function jE(e, t, r) {
  var n = Math.min(e.length, t.length) - 1, i = new Array(n), a = new Array(n), o = -1;
  for (e[n] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++o < n; )
    i[o] = es(e[o], e[o + 1]), a[o] = r(t[o], t[o + 1]);
  return function(l) {
    var u = qi(e, l, 1, n) - 1;
    return a[u](i[u](l));
  };
}
function Vi(e, t) {
  return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
}
function gl() {
  var e = Pv, t = Pv, r = Vn, n, i, a, o = et, l, u, s;
  function c() {
    var d = Math.min(e.length, t.length);
    return o !== et && (o = EE(e[0], e[d - 1])), l = d > 2 ? jE : kE, u = s = null, f;
  }
  function f(d) {
    return d == null || isNaN(d = +d) ? a : (u || (u = l(e.map(n), t, r)))(n(o(d)));
  }
  return f.invert = function(d) {
    return o(i((s || (s = l(t, e.map(n), vo)))(d)));
  }, f.domain = function(d) {
    return arguments.length ? (e = Array.from(d, ho), c()) : e.slice();
  }, f.range = function(d) {
    return arguments.length ? (t = Array.from(d), c()) : t.slice();
  }, f.rangeRound = function(d) {
    return t = Array.from(d), r = ac, c();
  }, f.clamp = function(d) {
    return arguments.length ? (o = d ? !0 : et, c()) : o !== et;
  }, f.interpolate = function(d) {
    return arguments.length ? (r = d, c()) : r;
  }, f.unknown = function(d) {
    return arguments.length ? (a = d, f) : a;
  }, function(d, v) {
    return n = d, i = v, c();
  };
}
function oc() {
  return gl()(et, et);
}
function IE(e) {
  return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
}
function po(e, t) {
  if ((r = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e")) < 0) return null;
  var r, n = e.slice(0, r);
  return [n.length > 1 ? n[0] + n.slice(2) : n, +e.slice(r + 1)];
}
function Nn(e) {
  return e = po(Math.abs(e)), e ? e[1] : NaN;
}
function CE(e, t) {
  return function(r, n) {
    for (var i = r.length, a = [], o = 0, l = e[0], u = 0; i > 0 && l > 0 && (u + l + 1 > n && (l = Math.max(1, n - u)), a.push(r.substring(i -= l, i + l)), !((u += l + 1) > n)); )
      l = e[o = (o + 1) % e.length];
    return a.reverse().join(t);
  };
}
function TE(e) {
  return function(t) {
    return t.replace(/[0-9]/g, function(r) {
      return e[+r];
    });
  };
}
var ME = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function Ii(e) {
  if (!(t = ME.exec(e))) throw new Error("invalid format: " + e);
  var t;
  return new lc({
    fill: t[1],
    align: t[2],
    sign: t[3],
    symbol: t[4],
    zero: t[5],
    width: t[6],
    comma: t[7],
    precision: t[8] && t[8].slice(1),
    trim: t[9],
    type: t[10]
  });
}
Ii.prototype = lc.prototype;
function lc(e) {
  this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
lc.prototype.toString = function() {
  return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
};
function DE(e) {
  e: for (var t = e.length, r = 1, n = -1, i; r < t; ++r) switch (e[r]) {
    case ".":
      n = i = r;
      break;
    case "0":
      n === 0 && (n = r), i = r;
      break;
    default:
      if (!+e[r]) break e;
      n > 0 && (n = 0);
      break;
  }
  return n > 0 ? e.slice(0, n) + e.slice(i + 1) : e;
}
var Pg;
function NE(e, t) {
  var r = po(e, t);
  if (!r) return e + "";
  var n = r[0], i = r[1], a = i - (Pg = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1, o = n.length;
  return a === o ? n : a > o ? n + new Array(a - o + 1).join("0") : a > 0 ? n.slice(0, a) + "." + n.slice(a) : "0." + new Array(1 - a).join("0") + po(e, Math.max(0, t + a - 1))[0];
}
function Ov(e, t) {
  var r = po(e, t);
  if (!r) return e + "";
  var n = r[0], i = r[1];
  return i < 0 ? "0." + new Array(-i).join("0") + n : n.length > i + 1 ? n.slice(0, i + 1) + "." + n.slice(i + 1) : n + new Array(i - n.length + 2).join("0");
}
var Av = {
  "%": (e, t) => (e * 100).toFixed(t),
  b: (e) => Math.round(e).toString(2),
  c: (e) => e + "",
  d: IE,
  e: (e, t) => e.toExponential(t),
  f: (e, t) => e.toFixed(t),
  g: (e, t) => e.toPrecision(t),
  o: (e) => Math.round(e).toString(8),
  p: (e, t) => Ov(e * 100, t),
  r: Ov,
  s: NE,
  X: (e) => Math.round(e).toString(16).toUpperCase(),
  x: (e) => Math.round(e).toString(16)
};
function Sv(e) {
  return e;
}
var Ev = Array.prototype.map, kv = [
  "y",
  "z",
  "a",
  "f",
  "p",
  "n",
  "µ",
  "m",
  "",
  "k",
  "M",
  "G",
  "T",
  "P",
  "E",
  "Z",
  "Y"
];
function $E(e) {
  var t = e.grouping === void 0 || e.thousands === void 0 ? Sv : CE(Ev.call(e.grouping, Number), e.thousands + ""), r = e.currency === void 0 ? "" : e.currency[0] + "", n = e.currency === void 0 ? "" : e.currency[1] + "", i = e.decimal === void 0 ? "." : e.decimal + "", a = e.numerals === void 0 ? Sv : TE(Ev.call(e.numerals, String)), o = e.percent === void 0 ? "%" : e.percent + "", l = e.minus === void 0 ? "−" : e.minus + "", u = e.nan === void 0 ? "NaN" : e.nan + "";
  function s(f) {
    f = Ii(f);
    var d = f.fill, v = f.align, h = f.sign, m = f.symbol, g = f.zero, p = f.width, x = f.comma, _ = f.precision, P = f.trim, A = f.type;
    A === "n" ? (x = !0, A = "g") : Av[A] || (_ === void 0 && (_ = 12), P = !0, A = "g"), (g || d === "0" && v === "=") && (g = !0, d = "0", v = "=");
    var O = m === "$" ? r : m === "#" && /[boxX]/.test(A) ? "0" + A.toLowerCase() : "", j = m === "$" ? n : /[%p]/.test(A) ? o : "", T = Av[A], M = /[defgprs%]/.test(A);
    _ = _ === void 0 ? 6 : /[gprs]/.test(A) ? Math.max(1, Math.min(21, _)) : Math.max(0, Math.min(20, _));
    function F(D) {
      var L = O, $ = j, W, N, U;
      if (A === "c")
        $ = T(D) + $, D = "";
      else {
        D = +D;
        var K = D < 0 || 1 / D < 0;
        if (D = isNaN(D) ? u : T(Math.abs(D), _), P && (D = DE(D)), K && +D == 0 && h !== "+" && (K = !1), L = (K ? h === "(" ? h : l : h === "-" || h === "(" ? "" : h) + L, $ = (A === "s" ? kv[8 + Pg / 3] : "") + $ + (K && h === "(" ? ")" : ""), M) {
          for (W = -1, N = D.length; ++W < N; ) if (U = D.charCodeAt(W), 48 > U || U > 57) {
            $ = (U === 46 ? i + D.slice(W + 1) : D.slice(W)) + $, D = D.slice(0, W);
            break;
          }
        }
      }
      x && !g && (D = t(D, 1 / 0));
      var b = L.length + D.length + $.length, w = b < p ? new Array(p - b + 1).join(d) : "";
      switch (x && g && (D = t(w + D, w.length ? p - $.length : 1 / 0), w = ""), v) {
        case "<":
          D = L + D + $ + w;
          break;
        case "=":
          D = L + w + D + $;
          break;
        case "^":
          D = w.slice(0, b = w.length >> 1) + L + D + $ + w.slice(b);
          break;
        default:
          D = w + L + D + $;
          break;
      }
      return a(D);
    }
    return F.toString = function() {
      return f + "";
    }, F;
  }
  function c(f, d) {
    var v = s((f = Ii(f), f.type = "f", f)), h = Math.max(-8, Math.min(8, Math.floor(Nn(d) / 3))) * 3, m = Math.pow(10, -h), g = kv[8 + h / 3];
    return function(p) {
      return v(m * p) + g;
    };
  }
  return {
    format: s,
    formatPrefix: c
  };
}
var xa, uc, Og;
LE({
  thousands: ",",
  grouping: [3],
  currency: ["$", ""]
});
function LE(e) {
  return xa = $E(e), uc = xa.format, Og = xa.formatPrefix, xa;
}
function RE(e) {
  return Math.max(0, -Nn(Math.abs(e)));
}
function BE(e, t) {
  return Math.max(0, Math.max(-8, Math.min(8, Math.floor(Nn(t) / 3))) * 3 - Nn(Math.abs(e)));
}
function zE(e, t) {
  return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, Nn(t) - Nn(e)) + 1;
}
function Ag(e, t, r, n) {
  var i = Xu(e, t, r), a;
  switch (n = Ii(n ?? ",f"), n.type) {
    case "s":
      var o = Math.max(Math.abs(e), Math.abs(t));
      return n.precision == null && !isNaN(a = BE(i, o)) && (n.precision = a), Og(n, o);
    case "":
    case "e":
    case "g":
    case "p":
    case "r":
      n.precision == null && !isNaN(a = zE(i, Math.max(Math.abs(e), Math.abs(t)))) && (n.precision = a - (n.type === "e"));
      break;
    case "f":
    case "%":
      n.precision == null && !isNaN(a = RE(i)) && (n.precision = a - (n.type === "%") * 2);
      break;
  }
  return uc(n);
}
function Tr(e) {
  var t = e.domain;
  return e.ticks = function(r) {
    var n = t();
    return Yu(n[0], n[n.length - 1], r ?? 10);
  }, e.tickFormat = function(r, n) {
    var i = t();
    return Ag(i[0], i[i.length - 1], r ?? 10, n);
  }, e.nice = function(r) {
    r == null && (r = 10);
    var n = t(), i = 0, a = n.length - 1, o = n[i], l = n[a], u, s, c = 10;
    for (l < o && (s = o, o = l, l = s, s = i, i = a, a = s); c-- > 0; ) {
      if (s = Gu(o, l, r), s === u)
        return n[i] = o, n[a] = l, t(n);
      if (s > 0)
        o = Math.floor(o / s) * s, l = Math.ceil(l / s) * s;
      else if (s < 0)
        o = Math.ceil(o * s) / s, l = Math.floor(l * s) / s;
      else break;
      u = s;
    }
    return e;
  }, e;
}
function Sg() {
  var e = oc();
  return e.copy = function() {
    return Vi(e, Sg());
  }, xt.apply(e, arguments), Tr(e);
}
function Eg(e) {
  var t;
  function r(n) {
    return n == null || isNaN(n = +n) ? t : n;
  }
  return r.invert = r, r.domain = r.range = function(n) {
    return arguments.length ? (e = Array.from(n, ho), r) : e.slice();
  }, r.unknown = function(n) {
    return arguments.length ? (t = n, r) : t;
  }, r.copy = function() {
    return Eg(e).unknown(t);
  }, e = arguments.length ? Array.from(e, ho) : [0, 1], Tr(r);
}
function kg(e, t) {
  e = e.slice();
  var r = 0, n = e.length - 1, i = e[r], a = e[n], o;
  return a < i && (o = r, r = n, n = o, o = i, i = a, a = o), e[r] = t.floor(i), e[n] = t.ceil(a), e;
}
function jv(e) {
  return Math.log(e);
}
function Iv(e) {
  return Math.exp(e);
}
function FE(e) {
  return -Math.log(-e);
}
function KE(e) {
  return -Math.exp(-e);
}
function WE(e) {
  return isFinite(e) ? +("1e" + e) : e < 0 ? 0 : e;
}
function UE(e) {
  return e === 10 ? WE : e === Math.E ? Math.exp : (t) => Math.pow(e, t);
}
function qE(e) {
  return e === Math.E ? Math.log : e === 10 && Math.log10 || e === 2 && Math.log2 || (e = Math.log(e), (t) => Math.log(t) / e);
}
function Cv(e) {
  return (t, r) => -e(-t, r);
}
function sc(e) {
  const t = e(jv, Iv), r = t.domain;
  let n = 10, i, a;
  function o() {
    return i = qE(n), a = UE(n), r()[0] < 0 ? (i = Cv(i), a = Cv(a), e(FE, KE)) : e(jv, Iv), t;
  }
  return t.base = function(l) {
    return arguments.length ? (n = +l, o()) : n;
  }, t.domain = function(l) {
    return arguments.length ? (r(l), o()) : r();
  }, t.ticks = (l) => {
    const u = r();
    let s = u[0], c = u[u.length - 1];
    const f = c < s;
    f && ([s, c] = [c, s]);
    let d = i(s), v = i(c), h, m;
    const g = l == null ? 10 : +l;
    let p = [];
    if (!(n % 1) && v - d < g) {
      if (d = Math.floor(d), v = Math.ceil(v), s > 0) {
        for (; d <= v; ++d) for (h = 1; h < n; ++h)
          if (m = d < 0 ? h / a(-d) : h * a(d), !(m < s)) {
            if (m > c) break;
            p.push(m);
          }
      } else for (; d <= v; ++d) for (h = n - 1; h >= 1; --h)
        if (m = d > 0 ? h / a(-d) : h * a(d), !(m < s)) {
          if (m > c) break;
          p.push(m);
        }
      p.length * 2 < g && (p = Yu(s, c, g));
    } else p = Yu(d, v, Math.min(v - d, g)).map(a);
    return f ? p.reverse() : p;
  }, t.tickFormat = (l, u) => {
    if (l == null && (l = 10), u == null && (u = n === 10 ? "s" : ","), typeof u != "function" && (!(n % 1) && (u = Ii(u)).precision == null && (u.trim = !0), u = uc(u)), l === 1 / 0) return u;
    const s = Math.max(1, n * l / t.ticks().length);
    return (c) => {
      let f = c / a(Math.round(i(c)));
      return f * n < n - 0.5 && (f *= n), f <= s ? u(c) : "";
    };
  }, t.nice = () => r(kg(r(), {
    floor: (l) => a(Math.floor(i(l))),
    ceil: (l) => a(Math.ceil(i(l)))
  })), t;
}
function jg() {
  const e = sc(gl()).domain([1, 10]);
  return e.copy = () => Vi(e, jg()).base(e.base()), xt.apply(e, arguments), e;
}
function Tv(e) {
  return function(t) {
    return Math.sign(t) * Math.log1p(Math.abs(t / e));
  };
}
function Mv(e) {
  return function(t) {
    return Math.sign(t) * Math.expm1(Math.abs(t)) * e;
  };
}
function cc(e) {
  var t = 1, r = e(Tv(t), Mv(t));
  return r.constant = function(n) {
    return arguments.length ? e(Tv(t = +n), Mv(t)) : t;
  }, Tr(r);
}
function Ig() {
  var e = cc(gl());
  return e.copy = function() {
    return Vi(e, Ig()).constant(e.constant());
  }, xt.apply(e, arguments);
}
function Dv(e) {
  return function(t) {
    return t < 0 ? -Math.pow(-t, e) : Math.pow(t, e);
  };
}
function HE(e) {
  return e < 0 ? -Math.sqrt(-e) : Math.sqrt(e);
}
function VE(e) {
  return e < 0 ? -e * e : e * e;
}
function fc(e) {
  var t = e(et, et), r = 1;
  function n() {
    return r === 1 ? e(et, et) : r === 0.5 ? e(HE, VE) : e(Dv(r), Dv(1 / r));
  }
  return t.exponent = function(i) {
    return arguments.length ? (r = +i, n()) : r;
  }, Tr(t);
}
function dc() {
  var e = fc(gl());
  return e.copy = function() {
    return Vi(e, dc()).exponent(e.exponent());
  }, xt.apply(e, arguments), e;
}
function YE() {
  return dc.apply(null, arguments).exponent(0.5);
}
function Nv(e) {
  return Math.sign(e) * e * e;
}
function GE(e) {
  return Math.sign(e) * Math.sqrt(Math.abs(e));
}
function Cg() {
  var e = oc(), t = [0, 1], r = !1, n;
  function i(a) {
    var o = GE(e(a));
    return isNaN(o) ? n : r ? Math.round(o) : o;
  }
  return i.invert = function(a) {
    return e.invert(Nv(a));
  }, i.domain = function(a) {
    return arguments.length ? (e.domain(a), i) : e.domain();
  }, i.range = function(a) {
    return arguments.length ? (e.range((t = Array.from(a, ho)).map(Nv)), i) : t.slice();
  }, i.rangeRound = function(a) {
    return i.range(a).round(!0);
  }, i.round = function(a) {
    return arguments.length ? (r = !!a, i) : r;
  }, i.clamp = function(a) {
    return arguments.length ? (e.clamp(a), i) : e.clamp();
  }, i.unknown = function(a) {
    return arguments.length ? (n = a, i) : n;
  }, i.copy = function() {
    return Cg(e.domain(), t).round(r).clamp(e.clamp()).unknown(n);
  }, xt.apply(i, arguments), Tr(i);
}
function Tg() {
  var e = [], t = [], r = [], n;
  function i() {
    var o = 0, l = Math.max(1, t.length);
    for (r = new Array(l - 1); ++o < l; ) r[o - 1] = VS(e, o / l);
    return a;
  }
  function a(o) {
    return o == null || isNaN(o = +o) ? n : t[qi(r, o)];
  }
  return a.invertExtent = function(o) {
    var l = t.indexOf(o);
    return l < 0 ? [NaN, NaN] : [l > 0 ? r[l - 1] : e[0], l < r.length ? r[l] : e[e.length - 1]];
  }, a.domain = function(o) {
    if (!arguments.length) return e.slice();
    e = [];
    for (let l of o) l != null && !isNaN(l = +l) && e.push(l);
    return e.sort(Or), i();
  }, a.range = function(o) {
    return arguments.length ? (t = Array.from(o), i()) : t.slice();
  }, a.unknown = function(o) {
    return arguments.length ? (n = o, a) : n;
  }, a.quantiles = function() {
    return r.slice();
  }, a.copy = function() {
    return Tg().domain(e).range(t).unknown(n);
  }, xt.apply(a, arguments);
}
function Mg() {
  var e = 0, t = 1, r = 1, n = [0.5], i = [0, 1], a;
  function o(u) {
    return u != null && u <= u ? i[qi(n, u, 0, r)] : a;
  }
  function l() {
    var u = -1;
    for (n = new Array(r); ++u < r; ) n[u] = ((u + 1) * t - (u - r) * e) / (r + 1);
    return o;
  }
  return o.domain = function(u) {
    return arguments.length ? ([e, t] = u, e = +e, t = +t, l()) : [e, t];
  }, o.range = function(u) {
    return arguments.length ? (r = (i = Array.from(u)).length - 1, l()) : i.slice();
  }, o.invertExtent = function(u) {
    var s = i.indexOf(u);
    return s < 0 ? [NaN, NaN] : s < 1 ? [e, n[0]] : s >= r ? [n[r - 1], t] : [n[s - 1], n[s]];
  }, o.unknown = function(u) {
    return arguments.length && (a = u), o;
  }, o.thresholds = function() {
    return n.slice();
  }, o.copy = function() {
    return Mg().domain([e, t]).range(i).unknown(a);
  }, xt.apply(Tr(o), arguments);
}
function Dg() {
  var e = [0.5], t = [0, 1], r, n = 1;
  function i(a) {
    return a != null && a <= a ? t[qi(e, a, 0, n)] : r;
  }
  return i.domain = function(a) {
    return arguments.length ? (e = Array.from(a), n = Math.min(e.length, t.length - 1), i) : e.slice();
  }, i.range = function(a) {
    return arguments.length ? (t = Array.from(a), n = Math.min(e.length, t.length - 1), i) : t.slice();
  }, i.invertExtent = function(a) {
    var o = t.indexOf(a);
    return [e[o - 1], e[o]];
  }, i.unknown = function(a) {
    return arguments.length ? (r = a, i) : r;
  }, i.copy = function() {
    return Dg().domain(e).range(t).unknown(r);
  }, xt.apply(i, arguments);
}
var tu = /* @__PURE__ */ new Date(), ru = /* @__PURE__ */ new Date();
function $e(e, t, r, n) {
  function i(a) {
    return e(a = arguments.length === 0 ? /* @__PURE__ */ new Date() : /* @__PURE__ */ new Date(+a)), a;
  }
  return i.floor = (a) => (e(a = /* @__PURE__ */ new Date(+a)), a), i.ceil = (a) => (e(a = /* @__PURE__ */ new Date(a - 1)), t(a, 1), e(a), a), i.round = (a) => {
    const o = i(a), l = i.ceil(a);
    return a - o < l - a ? o : l;
  }, i.offset = (a, o) => (t(a = /* @__PURE__ */ new Date(+a), o == null ? 1 : Math.floor(o)), a), i.range = (a, o, l) => {
    const u = [];
    if (a = i.ceil(a), l = l == null ? 1 : Math.floor(l), !(a < o) || !(l > 0)) return u;
    let s;
    do
      u.push(s = /* @__PURE__ */ new Date(+a)), t(a, l), e(a);
    while (s < a && a < o);
    return u;
  }, i.filter = (a) => $e((o) => {
    if (o >= o) for (; e(o), !a(o); ) o.setTime(o - 1);
  }, (o, l) => {
    if (o >= o) if (l < 0) for (; ++l <= 0; ) for (; t(o, -1), !a(o); ) ;
    else for (; --l >= 0; ) for (; t(o, 1), !a(o); ) ;
  }), r && (i.count = (a, o) => (tu.setTime(+a), ru.setTime(+o), e(tu), e(ru), Math.floor(r(tu, ru))), i.every = (a) => (a = Math.floor(a), !isFinite(a) || !(a > 0) ? null : a > 1 ? i.filter(n ? (o) => n(o) % a === 0 : (o) => i.count(0, o) % a === 0) : i)), i;
}
var mo = $e(() => {
}, (e, t) => {
  e.setTime(+e + t);
}, (e, t) => t - e);
mo.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? $e((t) => {
  t.setTime(Math.floor(t / e) * e);
}, (t, r) => {
  t.setTime(+t + r * e);
}, (t, r) => (r - t) / e) : mo);
var oF = mo.range, ir = 1e3, bt = ir * 60, ar = bt * 60, sr = ar * 24, vc = sr * 7, $v = sr * 30, nu = sr * 365, Wr = $e((e) => {
  e.setTime(e - e.getMilliseconds());
}, (e, t) => {
  e.setTime(+e + t * ir);
}, (e, t) => (t - e) / ir, (e) => e.getUTCSeconds()), lF = Wr.range, hc = $e((e) => {
  e.setTime(e - e.getMilliseconds() - e.getSeconds() * ir);
}, (e, t) => {
  e.setTime(+e + t * bt);
}, (e, t) => (t - e) / bt, (e) => e.getMinutes()), uF = hc.range, pc = $e((e) => {
  e.setUTCSeconds(0, 0);
}, (e, t) => {
  e.setTime(+e + t * bt);
}, (e, t) => (t - e) / bt, (e) => e.getUTCMinutes()), sF = pc.range, mc = $e((e) => {
  e.setTime(e - e.getMilliseconds() - e.getSeconds() * ir - e.getMinutes() * bt);
}, (e, t) => {
  e.setTime(+e + t * ar);
}, (e, t) => (t - e) / ar, (e) => e.getHours()), cF = mc.range, yc = $e((e) => {
  e.setUTCMinutes(0, 0, 0);
}, (e, t) => {
  e.setTime(+e + t * ar);
}, (e, t) => (t - e) / ar, (e) => e.getUTCHours()), fF = yc.range, Yi = $e((e) => e.setHours(0, 0, 0, 0), (e, t) => e.setDate(e.getDate() + t), (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * bt) / sr, (e) => e.getDate() - 1), dF = Yi.range, bl = $e((e) => {
  e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCDate(e.getUTCDate() + t);
}, (e, t) => (t - e) / sr, (e) => e.getUTCDate() - 1), vF = bl.range, Ng = $e((e) => {
  e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCDate(e.getUTCDate() + t);
}, (e, t) => (t - e) / sr, (e) => Math.floor(e / sr)), hF = Ng.range;
function sn(e) {
  return $e((t) => {
    t.setDate(t.getDate() - (t.getDay() + 7 - e) % 7), t.setHours(0, 0, 0, 0);
  }, (t, r) => {
    t.setDate(t.getDate() + r * 7);
  }, (t, r) => (r - t - (r.getTimezoneOffset() - t.getTimezoneOffset()) * bt) / vc);
}
var wl = sn(0), yo = sn(1), XE = sn(2), ZE = sn(3), $n = sn(4), QE = sn(5), JE = sn(6), pF = wl.range, mF = yo.range, yF = XE.range, gF = ZE.range, bF = $n.range, wF = QE.range, xF = JE.range;
function cn(e) {
  return $e((t) => {
    t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 7 - e) % 7), t.setUTCHours(0, 0, 0, 0);
  }, (t, r) => {
    t.setUTCDate(t.getUTCDate() + r * 7);
  }, (t, r) => (r - t) / vc);
}
var xl = cn(0), go = cn(1), ek = cn(2), tk = cn(3), Ln = cn(4), rk = cn(5), nk = cn(6), _F = xl.range, PF = go.range, OF = ek.range, AF = tk.range, SF = Ln.range, EF = rk.range, kF = nk.range, gc = $e((e) => {
  e.setDate(1), e.setHours(0, 0, 0, 0);
}, (e, t) => {
  e.setMonth(e.getMonth() + t);
}, (e, t) => t.getMonth() - e.getMonth() + (t.getFullYear() - e.getFullYear()) * 12, (e) => e.getMonth()), jF = gc.range, bc = $e((e) => {
  e.setUTCDate(1), e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCMonth(e.getUTCMonth() + t);
}, (e, t) => t.getUTCMonth() - e.getUTCMonth() + (t.getUTCFullYear() - e.getUTCFullYear()) * 12, (e) => e.getUTCMonth()), IF = bc.range, cr = $e((e) => {
  e.setMonth(0, 1), e.setHours(0, 0, 0, 0);
}, (e, t) => {
  e.setFullYear(e.getFullYear() + t);
}, (e, t) => t.getFullYear() - e.getFullYear(), (e) => e.getFullYear());
cr.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : $e((t) => {
  t.setFullYear(Math.floor(t.getFullYear() / e) * e), t.setMonth(0, 1), t.setHours(0, 0, 0, 0);
}, (t, r) => {
  t.setFullYear(t.getFullYear() + r * e);
});
var CF = cr.range, fr = $e((e) => {
  e.setUTCMonth(0, 1), e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCFullYear(e.getUTCFullYear() + t);
}, (e, t) => t.getUTCFullYear() - e.getUTCFullYear(), (e) => e.getUTCFullYear());
fr.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : $e((t) => {
  t.setUTCFullYear(Math.floor(t.getUTCFullYear() / e) * e), t.setUTCMonth(0, 1), t.setUTCHours(0, 0, 0, 0);
}, (t, r) => {
  t.setUTCFullYear(t.getUTCFullYear() + r * e);
});
var TF = fr.range;
function $g(e, t, r, n, i, a) {
  const o = [
    [
      Wr,
      1,
      ir
    ],
    [
      Wr,
      5,
      5 * ir
    ],
    [
      Wr,
      15,
      15 * ir
    ],
    [
      Wr,
      30,
      30 * ir
    ],
    [
      a,
      1,
      bt
    ],
    [
      a,
      5,
      5 * bt
    ],
    [
      a,
      15,
      15 * bt
    ],
    [
      a,
      30,
      30 * bt
    ],
    [
      i,
      1,
      ar
    ],
    [
      i,
      3,
      3 * ar
    ],
    [
      i,
      6,
      6 * ar
    ],
    [
      i,
      12,
      12 * ar
    ],
    [
      n,
      1,
      sr
    ],
    [
      n,
      2,
      2 * sr
    ],
    [
      r,
      1,
      vc
    ],
    [
      t,
      1,
      $v
    ],
    [
      t,
      3,
      3 * $v
    ],
    [
      e,
      1,
      nu
    ]
  ];
  function l(s, c, f) {
    const d = c < s;
    d && ([s, c] = [c, s]);
    const v = f && typeof f.range == "function" ? f : u(s, c, f), h = v ? v.range(s, +c + 1) : [];
    return d ? h.reverse() : h;
  }
  function u(s, c, f) {
    const d = Math.abs(c - s) / f, v = rc(([, , g]) => g).right(o, d);
    if (v === o.length) return e.every(Xu(s / nu, c / nu, f));
    if (v === 0) return mo.every(Math.max(Xu(s, c, f), 1));
    const [h, m] = o[d / o[v - 1][2] < o[v][2] / d ? v - 1 : v];
    return h.every(m);
  }
  return [l, u];
}
var [ik, ak] = $g(fr, bc, xl, Ng, yc, pc), [ok, lk] = $g(cr, gc, wl, Yi, mc, hc);
function iu(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(-1, e.m, e.d, e.H, e.M, e.S, e.L);
    return t.setFullYear(e.y), t;
  }
  return new Date(e.y, e.m, e.d, e.H, e.M, e.S, e.L);
}
function au(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(Date.UTC(-1, e.m, e.d, e.H, e.M, e.S, e.L));
    return t.setUTCFullYear(e.y), t;
  }
  return new Date(Date.UTC(e.y, e.m, e.d, e.H, e.M, e.S, e.L));
}
function ai(e, t, r) {
  return {
    y: e,
    m: t,
    d: r,
    H: 0,
    M: 0,
    S: 0,
    L: 0
  };
}
function uk(e) {
  var t = e.dateTime, r = e.date, n = e.time, i = e.periods, a = e.days, o = e.shortDays, l = e.months, u = e.shortMonths, s = oi(i), c = li(i), f = oi(a), d = li(a), v = oi(o), h = li(o), m = oi(l), g = li(l), p = oi(u), x = li(u), _ = {
    a: K,
    A: b,
    b: w,
    B: E,
    c: null,
    d: Kv,
    e: Kv,
    f: Ck,
    g: Fk,
    G: Wk,
    H: kk,
    I: jk,
    j: Ik,
    L: Lg,
    m: Tk,
    M: Mk,
    p: S,
    q: I,
    Q: qv,
    s: Hv,
    S: Dk,
    u: Nk,
    U: $k,
    V: Lk,
    w: Rk,
    W: Bk,
    x: null,
    X: null,
    y: zk,
    Y: Kk,
    Z: Uk,
    "%": Uv
  }, P = {
    a: k,
    A: R,
    b: z,
    B: q,
    c: null,
    d: Wv,
    e: Wv,
    f: Yk,
    g: ij,
    G: oj,
    H: qk,
    I: Hk,
    j: Vk,
    L: Bg,
    m: Gk,
    M: Xk,
    p: X,
    q: Y,
    Q: qv,
    s: Hv,
    S: Zk,
    u: Qk,
    U: Jk,
    V: ej,
    w: tj,
    W: rj,
    x: null,
    X: null,
    y: nj,
    Y: aj,
    Z: lj,
    "%": Uv
  }, A = {
    a: F,
    A: D,
    b: L,
    B: $,
    c: W,
    d: zv,
    e: zv,
    f: Ok,
    g: Bv,
    G: Rv,
    H: Fv,
    I: Fv,
    j: wk,
    L: Pk,
    m: bk,
    M: xk,
    p: M,
    q: gk,
    Q: Sk,
    s: Ek,
    S: _k,
    u: vk,
    U: hk,
    V: pk,
    w: dk,
    W: mk,
    x: N,
    X: U,
    y: Bv,
    Y: Rv,
    Z: yk,
    "%": Ak
  };
  _.x = O(r, _), _.X = O(n, _), _.c = O(t, _), P.x = O(r, P), P.X = O(n, P), P.c = O(t, P);
  function O(B, V) {
    return function(Q) {
      var H = [], te = -1, ee = 0, Be = B.length, Pe, _t, Dr;
      for (Q instanceof Date || (Q = /* @__PURE__ */ new Date(+Q)); ++te < Be; ) B.charCodeAt(te) === 37 && (H.push(B.slice(ee, te)), (_t = Lv[Pe = B.charAt(++te)]) != null ? Pe = B.charAt(++te) : _t = Pe === "e" ? " " : "0", (Dr = V[Pe]) && (Pe = Dr(Q, _t)), H.push(Pe), ee = te + 1);
      return H.push(B.slice(ee, te)), H.join("");
    };
  }
  function j(B, V) {
    return function(Q) {
      var H = ai(1900, void 0, 1), te = T(H, B, Q += "", 0), ee, Be;
      if (te != Q.length) return null;
      if ("Q" in H) return new Date(H.Q);
      if ("s" in H) return new Date(H.s * 1e3 + ("L" in H ? H.L : 0));
      if (V && !("Z" in H) && (H.Z = 0), "p" in H && (H.H = H.H % 12 + H.p * 12), H.m === void 0 && (H.m = "q" in H ? H.q : 0), "V" in H) {
        if (H.V < 1 || H.V > 53) return null;
        "w" in H || (H.w = 1), "Z" in H ? (ee = au(ai(H.y, 0, 1)), Be = ee.getUTCDay(), ee = Be > 4 || Be === 0 ? go.ceil(ee) : go(ee), ee = bl.offset(ee, (H.V - 1) * 7), H.y = ee.getUTCFullYear(), H.m = ee.getUTCMonth(), H.d = ee.getUTCDate() + (H.w + 6) % 7) : (ee = iu(ai(H.y, 0, 1)), Be = ee.getDay(), ee = Be > 4 || Be === 0 ? yo.ceil(ee) : yo(ee), ee = Yi.offset(ee, (H.V - 1) * 7), H.y = ee.getFullYear(), H.m = ee.getMonth(), H.d = ee.getDate() + (H.w + 6) % 7);
      } else ("W" in H || "U" in H) && ("w" in H || (H.w = "u" in H ? H.u % 7 : "W" in H ? 1 : 0), Be = "Z" in H ? au(ai(H.y, 0, 1)).getUTCDay() : iu(ai(H.y, 0, 1)).getDay(), H.m = 0, H.d = "W" in H ? (H.w + 6) % 7 + H.W * 7 - (Be + 5) % 7 : H.w + H.U * 7 - (Be + 6) % 7);
      return "Z" in H ? (H.H += H.Z / 100 | 0, H.M += H.Z % 100, au(H)) : iu(H);
    };
  }
  function T(B, V, Q, H) {
    for (var te = 0, ee = V.length, Be = Q.length, Pe, _t; te < ee; ) {
      if (H >= Be) return -1;
      if (Pe = V.charCodeAt(te++), Pe === 37) {
        if (Pe = V.charAt(te++), _t = A[Pe in Lv ? V.charAt(te++) : Pe], !_t || (H = _t(B, Q, H)) < 0) return -1;
      } else if (Pe != Q.charCodeAt(H++)) return -1;
    }
    return H;
  }
  function M(B, V, Q) {
    var H = s.exec(V.slice(Q));
    return H ? (B.p = c.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function F(B, V, Q) {
    var H = v.exec(V.slice(Q));
    return H ? (B.w = h.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function D(B, V, Q) {
    var H = f.exec(V.slice(Q));
    return H ? (B.w = d.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function L(B, V, Q) {
    var H = p.exec(V.slice(Q));
    return H ? (B.m = x.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function $(B, V, Q) {
    var H = m.exec(V.slice(Q));
    return H ? (B.m = g.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function W(B, V, Q) {
    return T(B, t, V, Q);
  }
  function N(B, V, Q) {
    return T(B, r, V, Q);
  }
  function U(B, V, Q) {
    return T(B, n, V, Q);
  }
  function K(B) {
    return o[B.getDay()];
  }
  function b(B) {
    return a[B.getDay()];
  }
  function w(B) {
    return u[B.getMonth()];
  }
  function E(B) {
    return l[B.getMonth()];
  }
  function S(B) {
    return i[+(B.getHours() >= 12)];
  }
  function I(B) {
    return 1 + ~~(B.getMonth() / 3);
  }
  function k(B) {
    return o[B.getUTCDay()];
  }
  function R(B) {
    return a[B.getUTCDay()];
  }
  function z(B) {
    return u[B.getUTCMonth()];
  }
  function q(B) {
    return l[B.getUTCMonth()];
  }
  function X(B) {
    return i[+(B.getUTCHours() >= 12)];
  }
  function Y(B) {
    return 1 + ~~(B.getUTCMonth() / 3);
  }
  return {
    format: function(B) {
      var V = O(B += "", _);
      return V.toString = function() {
        return B;
      }, V;
    },
    parse: function(B) {
      var V = j(B += "", !1);
      return V.toString = function() {
        return B;
      }, V;
    },
    utcFormat: function(B) {
      var V = O(B += "", P);
      return V.toString = function() {
        return B;
      }, V;
    },
    utcParse: function(B) {
      var V = j(B += "", !0);
      return V.toString = function() {
        return B;
      }, V;
    }
  };
}
var Lv = {
  "-": "",
  _: " ",
  0: "0"
}, We = /^\s*\d+/, sk = /^%/, ck = /[\\^$*+?|[\]().{}]/g;
function fe(e, t, r) {
  var n = e < 0 ? "-" : "", i = (n ? -e : e) + "", a = i.length;
  return n + (a < r ? new Array(r - a + 1).join(t) + i : i);
}
function fk(e) {
  return e.replace(ck, "\\$&");
}
function oi(e) {
  return new RegExp("^(?:" + e.map(fk).join("|") + ")", "i");
}
function li(e) {
  return new Map(e.map((t, r) => [t.toLowerCase(), r]));
}
function dk(e, t, r) {
  var n = We.exec(t.slice(r, r + 1));
  return n ? (e.w = +n[0], r + n[0].length) : -1;
}
function vk(e, t, r) {
  var n = We.exec(t.slice(r, r + 1));
  return n ? (e.u = +n[0], r + n[0].length) : -1;
}
function hk(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.U = +n[0], r + n[0].length) : -1;
}
function pk(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.V = +n[0], r + n[0].length) : -1;
}
function mk(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.W = +n[0], r + n[0].length) : -1;
}
function Rv(e, t, r) {
  var n = We.exec(t.slice(r, r + 4));
  return n ? (e.y = +n[0], r + n[0].length) : -1;
}
function Bv(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.y = +n[0] + (+n[0] > 68 ? 1900 : 2e3), r + n[0].length) : -1;
}
function yk(e, t, r) {
  var n = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(t.slice(r, r + 6));
  return n ? (e.Z = n[1] ? 0 : -(n[2] + (n[3] || "00")), r + n[0].length) : -1;
}
function gk(e, t, r) {
  var n = We.exec(t.slice(r, r + 1));
  return n ? (e.q = n[0] * 3 - 3, r + n[0].length) : -1;
}
function bk(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.m = n[0] - 1, r + n[0].length) : -1;
}
function zv(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.d = +n[0], r + n[0].length) : -1;
}
function wk(e, t, r) {
  var n = We.exec(t.slice(r, r + 3));
  return n ? (e.m = 0, e.d = +n[0], r + n[0].length) : -1;
}
function Fv(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.H = +n[0], r + n[0].length) : -1;
}
function xk(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.M = +n[0], r + n[0].length) : -1;
}
function _k(e, t, r) {
  var n = We.exec(t.slice(r, r + 2));
  return n ? (e.S = +n[0], r + n[0].length) : -1;
}
function Pk(e, t, r) {
  var n = We.exec(t.slice(r, r + 3));
  return n ? (e.L = +n[0], r + n[0].length) : -1;
}
function Ok(e, t, r) {
  var n = We.exec(t.slice(r, r + 6));
  return n ? (e.L = Math.floor(n[0] / 1e3), r + n[0].length) : -1;
}
function Ak(e, t, r) {
  var n = sk.exec(t.slice(r, r + 1));
  return n ? r + n[0].length : -1;
}
function Sk(e, t, r) {
  var n = We.exec(t.slice(r));
  return n ? (e.Q = +n[0], r + n[0].length) : -1;
}
function Ek(e, t, r) {
  var n = We.exec(t.slice(r));
  return n ? (e.s = +n[0], r + n[0].length) : -1;
}
function Kv(e, t) {
  return fe(e.getDate(), t, 2);
}
function kk(e, t) {
  return fe(e.getHours(), t, 2);
}
function jk(e, t) {
  return fe(e.getHours() % 12 || 12, t, 2);
}
function Ik(e, t) {
  return fe(1 + Yi.count(cr(e), e), t, 3);
}
function Lg(e, t) {
  return fe(e.getMilliseconds(), t, 3);
}
function Ck(e, t) {
  return Lg(e, t) + "000";
}
function Tk(e, t) {
  return fe(e.getMonth() + 1, t, 2);
}
function Mk(e, t) {
  return fe(e.getMinutes(), t, 2);
}
function Dk(e, t) {
  return fe(e.getSeconds(), t, 2);
}
function Nk(e) {
  var t = e.getDay();
  return t === 0 ? 7 : t;
}
function $k(e, t) {
  return fe(wl.count(cr(e) - 1, e), t, 2);
}
function Rg(e) {
  var t = e.getDay();
  return t >= 4 || t === 0 ? $n(e) : $n.ceil(e);
}
function Lk(e, t) {
  return e = Rg(e), fe($n.count(cr(e), e) + (cr(e).getDay() === 4), t, 2);
}
function Rk(e) {
  return e.getDay();
}
function Bk(e, t) {
  return fe(yo.count(cr(e) - 1, e), t, 2);
}
function zk(e, t) {
  return fe(e.getFullYear() % 100, t, 2);
}
function Fk(e, t) {
  return e = Rg(e), fe(e.getFullYear() % 100, t, 2);
}
function Kk(e, t) {
  return fe(e.getFullYear() % 1e4, t, 4);
}
function Wk(e, t) {
  var r = e.getDay();
  return e = r >= 4 || r === 0 ? $n(e) : $n.ceil(e), fe(e.getFullYear() % 1e4, t, 4);
}
function Uk(e) {
  var t = e.getTimezoneOffset();
  return (t > 0 ? "-" : (t *= -1, "+")) + fe(t / 60 | 0, "0", 2) + fe(t % 60, "0", 2);
}
function Wv(e, t) {
  return fe(e.getUTCDate(), t, 2);
}
function qk(e, t) {
  return fe(e.getUTCHours(), t, 2);
}
function Hk(e, t) {
  return fe(e.getUTCHours() % 12 || 12, t, 2);
}
function Vk(e, t) {
  return fe(1 + bl.count(fr(e), e), t, 3);
}
function Bg(e, t) {
  return fe(e.getUTCMilliseconds(), t, 3);
}
function Yk(e, t) {
  return Bg(e, t) + "000";
}
function Gk(e, t) {
  return fe(e.getUTCMonth() + 1, t, 2);
}
function Xk(e, t) {
  return fe(e.getUTCMinutes(), t, 2);
}
function Zk(e, t) {
  return fe(e.getUTCSeconds(), t, 2);
}
function Qk(e) {
  var t = e.getUTCDay();
  return t === 0 ? 7 : t;
}
function Jk(e, t) {
  return fe(xl.count(fr(e) - 1, e), t, 2);
}
function zg(e) {
  var t = e.getUTCDay();
  return t >= 4 || t === 0 ? Ln(e) : Ln.ceil(e);
}
function ej(e, t) {
  return e = zg(e), fe(Ln.count(fr(e), e) + (fr(e).getUTCDay() === 4), t, 2);
}
function tj(e) {
  return e.getUTCDay();
}
function rj(e, t) {
  return fe(go.count(fr(e) - 1, e), t, 2);
}
function nj(e, t) {
  return fe(e.getUTCFullYear() % 100, t, 2);
}
function ij(e, t) {
  return e = zg(e), fe(e.getUTCFullYear() % 100, t, 2);
}
function aj(e, t) {
  return fe(e.getUTCFullYear() % 1e4, t, 4);
}
function oj(e, t) {
  var r = e.getUTCDay();
  return e = r >= 4 || r === 0 ? Ln(e) : Ln.ceil(e), fe(e.getUTCFullYear() % 1e4, t, 4);
}
function lj() {
  return "+0000";
}
function Uv() {
  return "%";
}
function qv(e) {
  return +e;
}
function Hv(e) {
  return Math.floor(+e / 1e3);
}
var pn, Fg, uj, Kg, sj;
cj({
  dateTime: "%x, %X",
  date: "%-m/%-d/%Y",
  time: "%-I:%M:%S %p",
  periods: ["AM", "PM"],
  days: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ],
  shortDays: [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat"
  ],
  months: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ],
  shortMonths: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ]
});
function cj(e) {
  return pn = uk(e), Fg = pn.format, uj = pn.parse, Kg = pn.utcFormat, sj = pn.utcParse, pn;
}
function fj(e) {
  return new Date(e);
}
function dj(e) {
  return e instanceof Date ? +e : +/* @__PURE__ */ new Date(+e);
}
function wc(e, t, r, n, i, a, o, l, u, s) {
  var c = oc(), f = c.invert, d = c.domain, v = s(".%L"), h = s(":%S"), m = s("%I:%M"), g = s("%I %p"), p = s("%a %d"), x = s("%b %d"), _ = s("%B"), P = s("%Y");
  function A(O) {
    return (u(O) < O ? v : l(O) < O ? h : o(O) < O ? m : a(O) < O ? g : n(O) < O ? i(O) < O ? p : x : r(O) < O ? _ : P)(O);
  }
  return c.invert = function(O) {
    return new Date(f(O));
  }, c.domain = function(O) {
    return arguments.length ? d(Array.from(O, dj)) : d().map(fj);
  }, c.ticks = function(O) {
    var j = d();
    return e(j[0], j[j.length - 1], O ?? 10);
  }, c.tickFormat = function(O, j) {
    return j == null ? A : s(j);
  }, c.nice = function(O) {
    var j = d();
    return (!O || typeof O.range != "function") && (O = t(j[0], j[j.length - 1], O ?? 10)), O ? d(kg(j, O)) : c;
  }, c.copy = function() {
    return Vi(c, wc(e, t, r, n, i, a, o, l, u, s));
  }, c;
}
function vj() {
  return xt.apply(wc(ok, lk, cr, gc, wl, Yi, mc, hc, Wr, Fg).domain([new Date(2e3, 0, 1), new Date(2e3, 0, 2)]), arguments);
}
function hj() {
  return xt.apply(wc(ik, ak, fr, bc, xl, bl, yc, pc, Wr, Kg).domain([Date.UTC(2e3, 0, 1), Date.UTC(2e3, 0, 2)]), arguments);
}
function _l() {
  var e = 0, t = 1, r, n, i, a, o = et, l = !1, u;
  function s(f) {
    return f == null || isNaN(f = +f) ? u : o(i === 0 ? 0.5 : (f = (a(f) - r) * i, l ? Math.max(0, Math.min(1, f)) : f));
  }
  s.domain = function(f) {
    return arguments.length ? ([e, t] = f, r = a(e = +e), n = a(t = +t), i = r === n ? 0 : 1 / (n - r), s) : [e, t];
  }, s.clamp = function(f) {
    return arguments.length ? (l = !!f, s) : l;
  }, s.interpolator = function(f) {
    return arguments.length ? (o = f, s) : o;
  };
  function c(f) {
    return function(d) {
      var v, h;
      return arguments.length ? ([v, h] = d, o = f(v, h), s) : [o(0), o(1)];
    };
  }
  return s.range = c(Vn), s.rangeRound = c(ac), s.unknown = function(f) {
    return arguments.length ? (u = f, s) : u;
  }, function(f) {
    return a = f, r = f(e), n = f(t), i = r === n ? 0 : 1 / (n - r), s;
  };
}
function Mr(e, t) {
  return t.domain(e.domain()).interpolator(e.interpolator()).clamp(e.clamp()).unknown(e.unknown());
}
function Wg() {
  var e = Tr(_l()(et));
  return e.copy = function() {
    return Mr(e, Wg());
  }, hr.apply(e, arguments);
}
function Ug() {
  var e = sc(_l()).domain([1, 10]);
  return e.copy = function() {
    return Mr(e, Ug()).base(e.base());
  }, hr.apply(e, arguments);
}
function qg() {
  var e = cc(_l());
  return e.copy = function() {
    return Mr(e, qg()).constant(e.constant());
  }, hr.apply(e, arguments);
}
function xc() {
  var e = fc(_l());
  return e.copy = function() {
    return Mr(e, xc()).exponent(e.exponent());
  }, hr.apply(e, arguments);
}
function pj() {
  return xc.apply(null, arguments).exponent(0.5);
}
function Hg() {
  var e = [], t = et;
  function r(n) {
    if (n != null && !isNaN(n = +n)) return t((qi(e, n, 1) - 1) / (e.length - 1));
  }
  return r.domain = function(n) {
    if (!arguments.length) return e.slice();
    e = [];
    for (let i of n) i != null && !isNaN(i = +i) && e.push(i);
    return e.sort(Or), r;
  }, r.interpolator = function(n) {
    return arguments.length ? (t = n, r) : t;
  }, r.range = function() {
    return e.map((n, i) => t(i / (e.length - 1)));
  }, r.quantiles = function(n) {
    return Array.from({ length: n + 1 }, (i, a) => HS(e, a / n));
  }, r.copy = function() {
    return Hg(t).domain(e);
  }, hr.apply(r, arguments);
}
function Pl() {
  var e = 0, t = 0.5, r = 1, n = 1, i, a, o, l, u, s = et, c, f = !1, d;
  function v(m) {
    return isNaN(m = +m) ? d : (m = 0.5 + ((m = +c(m)) - a) * (n * m < n * a ? l : u), s(f ? Math.max(0, Math.min(1, m)) : m));
  }
  v.domain = function(m) {
    return arguments.length ? ([e, t, r] = m, i = c(e = +e), a = c(t = +t), o = c(r = +r), l = i === a ? 0 : 0.5 / (a - i), u = a === o ? 0 : 0.5 / (o - a), n = a < i ? -1 : 1, v) : [
      e,
      t,
      r
    ];
  }, v.clamp = function(m) {
    return arguments.length ? (f = !!m, v) : f;
  }, v.interpolator = function(m) {
    return arguments.length ? (s = m, v) : s;
  };
  function h(m) {
    return function(g) {
      var p, x, _;
      return arguments.length ? ([p, x, _] = g, s = AE(m, [
        p,
        x,
        _
      ]), v) : [
        s(0),
        s(0.5),
        s(1)
      ];
    };
  }
  return v.range = h(Vn), v.rangeRound = h(ac), v.unknown = function(m) {
    return arguments.length ? (d = m, v) : d;
  }, function(m) {
    return c = m, i = m(e), a = m(t), o = m(r), l = i === a ? 0 : 0.5 / (a - i), u = a === o ? 0 : 0.5 / (o - a), n = a < i ? -1 : 1, v;
  };
}
function Vg() {
  var e = Tr(Pl()(et));
  return e.copy = function() {
    return Mr(e, Vg());
  }, hr.apply(e, arguments);
}
function Yg() {
  var e = sc(Pl()).domain([
    0.1,
    1,
    10
  ]);
  return e.copy = function() {
    return Mr(e, Yg()).base(e.base());
  }, hr.apply(e, arguments);
}
function Gg() {
  var e = cc(Pl());
  return e.copy = function() {
    return Mr(e, Gg()).constant(e.constant());
  }, hr.apply(e, arguments);
}
function _c() {
  var e = fc(Pl());
  return e.copy = function() {
    return Mr(e, _c()).exponent(e.exponent());
  }, hr.apply(e, arguments);
}
function mj() {
  return _c.apply(null, arguments).exponent(0.5);
}
var Xg = /* @__PURE__ */ q1({
  scaleBand: () => ic,
  scaleDiverging: () => Vg,
  scaleDivergingLog: () => Yg,
  scaleDivergingPow: () => _c,
  scaleDivergingSqrt: () => mj,
  scaleDivergingSymlog: () => Gg,
  scaleIdentity: () => Eg,
  scaleImplicit: () => Zu,
  scaleLinear: () => Sg,
  scaleLog: () => jg,
  scaleOrdinal: () => nc,
  scalePoint: () => GS,
  scalePow: () => dc,
  scaleQuantile: () => Tg,
  scaleQuantize: () => Mg,
  scaleRadial: () => Cg,
  scaleSequential: () => Wg,
  scaleSequentialLog: () => Ug,
  scaleSequentialPow: () => xc,
  scaleSequentialQuantile: () => Hg,
  scaleSequentialSqrt: () => pj,
  scaleSequentialSymlog: () => qg,
  scaleSqrt: () => YE,
  scaleSymlog: () => Ig,
  scaleThreshold: () => Dg,
  scaleTime: () => vj,
  scaleUtc: () => hj,
  tickFormat: () => Ag
});
function yj(e) {
  var t = Xg;
  if (e in t && typeof t[e] == "function") return t[e]();
  var r = "scale".concat($i(e));
  if (r in t && typeof t[r] == "function") return t[r]();
}
function Vv(e, t, r) {
  if (typeof e == "function") return e.copy().domain(t).range(r);
  if (e != null) {
    var n = yj(e);
    if (n != null)
      return n.domain(t).range(r), n;
  }
}
function Ol(e, t, r, n) {
  if (!(r == null || n == null))
    return typeof e.scale == "function" ? Vv(e.scale, r, n) : Vv(t, r, n);
}
function gj(e) {
  return "scale".concat($i(e));
}
function bj(e) {
  return gj(e) in Xg;
}
var Zg = (e, t, r) => {
  if (e != null) {
    var { scale: n, type: i } = e;
    if (n === "auto")
      return i === "category" && r && (r.indexOf("LineChart") >= 0 || r.indexOf("AreaChart") >= 0 || r.indexOf("ComposedChart") >= 0 && !t) ? "point" : i === "category" ? "band" : "linear";
    if (typeof n == "string") return bj(n) ? n : "point";
  }
};
function wj(e, t) {
  for (var r = 0, n = e.length, i = e[0] < e[e.length - 1]; r < n; ) {
    var a = Math.floor((r + n) / 2);
    (i ? e[a] < t : e[a] > t) ? r = a + 1 : n = a;
  }
  return r;
}
function Qg(e, t) {
  if (e) {
    var r = t ?? e.domain(), n = r.map((a) => {
      var o;
      return (o = e(a)) !== null && o !== void 0 ? o : 0;
    }), i = e.range();
    if (!(r.length === 0 || i.length < 2))
      return (a) => {
        var o, l, u = wj(n, a);
        if (u <= 0) return r[0];
        if (u >= r.length) return r[r.length - 1];
        var s = (o = n[u - 1]) !== null && o !== void 0 ? o : 0, c = (l = n[u]) !== null && l !== void 0 ? l : 0;
        return Math.abs(a - s) <= Math.abs(a - c) ? r[u - 1] : r[u];
      };
  }
}
function xj(e) {
  if (e != null)
    return "invert" in e && typeof e.invert == "function" ? e.invert.bind(e) : Qg(e, void 0);
}
function Yv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function bo(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Yv(Object(r), !0).forEach(function(n) {
      _j(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Yv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function _j(e, t, r) {
  return (t = Pj(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function Pj(e) {
  var t = Oj(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function Oj(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var ts = [0, "auto"], Te = {
  allowDataOverflow: !1,
  allowDecimals: !0,
  allowDuplicatedCategory: !0,
  angle: 0,
  dataKey: void 0,
  domain: void 0,
  height: 30,
  hide: !0,
  id: 0,
  includeHidden: !1,
  interval: "preserveEnd",
  minTickGap: 5,
  mirror: !1,
  name: void 0,
  orientation: "bottom",
  padding: {
    left: 0,
    right: 0
  },
  reversed: !1,
  scale: "auto",
  tick: !0,
  tickCount: 5,
  tickFormatter: void 0,
  ticks: void 0,
  type: "category",
  unit: void 0,
  niceTicks: "auto"
}, Jg = (e, t) => e.cartesianAxis.xAxis[t], pr = (e, t) => {
  var r = Jg(e, t);
  return r ?? Te;
}, Me = {
  allowDataOverflow: !1,
  allowDecimals: !0,
  allowDuplicatedCategory: !0,
  angle: 0,
  dataKey: void 0,
  domain: ts,
  hide: !0,
  id: 0,
  includeHidden: !1,
  interval: "preserveEnd",
  minTickGap: 5,
  mirror: !1,
  name: void 0,
  orientation: "left",
  padding: {
    top: 0,
    bottom: 0
  },
  reversed: !1,
  scale: "auto",
  tick: !0,
  tickCount: 5,
  tickFormatter: void 0,
  ticks: void 0,
  type: "number",
  unit: void 0,
  niceTicks: "auto",
  width: 60
}, e0 = (e, t) => e.cartesianAxis.yAxis[t], mr = (e, t) => {
  var r = e0(e, t);
  return r ?? Me;
}, Aj = {
  domain: [0, "auto"],
  includeHidden: !1,
  reversed: !1,
  allowDataOverflow: !1,
  allowDuplicatedCategory: !1,
  dataKey: void 0,
  id: 0,
  name: "",
  range: [64, 64],
  scale: "auto",
  type: "number",
  unit: ""
}, Pc = (e, t) => {
  var r = e.cartesianAxis.zAxis[t];
  return r ?? Aj;
}, Se = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return pr(e, r);
    case "yAxis":
      return mr(e, r);
    case "zAxis":
      return Pc(e, r);
    case "angleAxis":
      return Un(e, r);
    case "radiusAxis":
      return Wi(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, Sj = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return pr(e, r);
    case "yAxis":
      return mr(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, fn = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return pr(e, r);
    case "yAxis":
      return mr(e, r);
    case "angleAxis":
      return Un(e, r);
    case "radiusAxis":
      return Wi(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, t0 = (e) => e.graphicalItems.cartesianItems.some((t) => t.type === "bar") || e.graphicalItems.polarItems.some((t) => t.type === "radialBar");
function Oc(e, t) {
  return (r) => {
    switch (e) {
      case "xAxis":
        return "xAxisId" in r && r.xAxisId === t;
      case "yAxis":
        return "yAxisId" in r && r.yAxisId === t;
      case "zAxis":
        return "zAxisId" in r && r.zAxisId === t;
      case "angleAxis":
        return "angleAxisId" in r && r.angleAxisId === t;
      case "radiusAxis":
        return "radiusAxisId" in r && r.radiusAxisId === t;
      default:
        return !1;
    }
  };
}
var Gi = (e) => e.graphicalItems.cartesianItems, Ej = C([ye, Ui], Oc), Ac = (e, t, r) => e.filter(r).filter((n) => t?.includeHidden === !0 ? !0 : !n.hide), Yn = C([
  Gi,
  Se,
  Ej
], Ac, { memoizeOptions: { resultEqualityCheck: hl } }), r0 = C([Yn], (e) => e.filter((t) => t.type === "area" || t.type === "bar").filter(dl)), n0 = (e) => e.filter((t) => !("stackId" in t) || t.stackId === void 0), kj = C([Yn], n0), Sc = (e) => e.map((t) => t.data).filter(Boolean).flat(1), jj = C([Yn], (e) => e.some((t) => !t.data)), i0 = C([Yn], Sc, { memoizeOptions: { resultEqualityCheck: hl } }), Ec = (e, t) => {
  var { chartData: r = [], dataStartIndex: n, dataEndIndex: i } = t;
  return e.length > 0 ? e : r.slice(n, i + 1);
}, kc = C([i0, Fi], Ec), a0 = (e, t, r) => t?.dataKey != null ? e.map((n) => ({ value: se(n, t.dataKey) })) : r.length > 0 ? r.map((n) => n.dataKey).flatMap((n) => e.map((i) => ({ value: se(i, n) }))) : e.map((n) => ({ value: n })), o0 = (e, t, r, n, i, a) => {
  var { chartData: o = [], dataStartIndex: l, dataEndIndex: u } = n, s = a0(e, t, r);
  return i && t?.dataKey != null && a.length > 0 ? [...o.slice(l, u + 1).map((c) => ({ value: se(c, t.dataKey) })).filter((c) => c.value != null), ...s] : s;
}, Xi = C([
  kc,
  Se,
  Yn,
  Fi,
  jj,
  i0
], o0);
function Cn(e) {
  if (Ut(e) || e instanceof Date) {
    var t = Number(e);
    if (ae(t)) return t;
  }
}
function Gv(e) {
  if (Array.isArray(e)) {
    var t = [Cn(e[0]), Cn(e[1])];
    return Ft(t) ? t : void 0;
  }
  var r = Cn(e);
  if (r != null)
    return [r, r];
}
function Vt(e) {
  return e.map(Cn).filter(nt);
}
function Ij(e, t) {
  var r = Cn(e), n = Cn(t);
  return r == null && n == null ? 0 : r == null ? -1 : n == null ? 1 : r - n;
}
var Cj = C([Xi], (e) => e?.map((t) => t.value).sort(Ij));
function l0(e, t) {
  switch (e) {
    case "xAxis":
      return t.direction === "x";
    case "yAxis":
      return t.direction === "y";
    default:
      return !1;
  }
}
function Tj(e, t, r) {
  if (!r) return [];
  if (!r.length) return [];
  var n;
  if (typeof t == "number" && !Ct(t)) n = t;
  else if (Array.isArray(t)) {
    var i = Vt(t);
    i.length > 0 && (n = Math.max(...i));
  }
  return n == null ? [] : Vt(r.flatMap((a) => {
    var o = se(e, a.dataKey), l, u;
    if (Array.isArray(o) ? [l, u] = o : l = u = o, !(!ae(l) || !ae(u)))
      return [n - l, n + u];
  }));
}
var Le = (e) => fn(e, Fe(e), Hn(e)), Rn = C([Le], (e) => e?.dataKey), Mj = C([
  r0,
  Fi,
  Le
], ng), u0 = (e, t, r, n) => {
  var i = t.reduce((a, o) => {
    if (o.stackId == null) return a;
    var l = a[o.stackId];
    return l == null && (l = []), l.push(o), a[o.stackId] = l, a;
  }, {});
  return Object.fromEntries(Object.entries(i).map((a) => {
    var [o, l] = a, u = n ? [...l].reverse() : l;
    return [o, {
      stackedData: yP(e, u.map(fl), r),
      graphicalItems: u
    }];
  }));
}, wo = C([
  Mj,
  r0,
  Ki,
  Zy
], u0), s0 = (e, t, r, n) => {
  var { dataStartIndex: i, dataEndIndex: a } = t;
  if (n == null && r !== "zAxis") {
    var o = xP(e, i, a);
    if (!(o != null && o[0] === 0 && o[1] === 0))
      return o;
  }
}, Dj = C([Se], (e) => e.allowDataOverflow), jc = (e) => {
  var t;
  if (e == null || !("domain" in e)) return ts;
  if (e.domain != null) return e.domain;
  if ("ticks" in e && e.ticks != null) {
    if (e.type === "number") {
      var r = Vt(e.ticks);
      return [Math.min(...r), Math.max(...r)];
    }
    if (e.type === "category") return e.ticks.map(String);
  }
  return (t = e?.domain) !== null && t !== void 0 ? t : ts;
}, Ic = C([Se], jc), Cc = C([Ic, Dj], Wy), Nj = C([
  wo,
  Nt,
  ye,
  Cc
], s0, { memoizeOptions: { resultEqualityCheck: vl } }), Al = (e) => e.errorBars, $j = (e, t, r) => e.flatMap((n) => t[n.id]).filter(Boolean).filter((n) => l0(r, n)), xo = function() {
  for (var t = arguments.length, r = new Array(t), n = 0; n < t; n++) r[n] = arguments[n];
  var i = r.filter(Boolean);
  if (i.length !== 0) {
    var a = i.flat();
    return [Math.min(...a), Math.max(...a)];
  }
}, Tc = function(t, r, n, i, a) {
  var o = arguments.length > 5 && arguments[5] !== void 0 ? arguments[5] : [], l, u;
  if (n.length > 0 && n.forEach((s) => {
    var c, f = s.data != null ? [...s.data] : o, d = (c = i[s.id]) === null || c === void 0 ? void 0 : c.filter((v) => l0(a, v));
    f.forEach((v) => {
      var h, m = se(v, (h = r.dataKey) !== null && h !== void 0 ? h : s.dataKey), g = Tj(v, m, d);
      if (g.length >= 2) {
        var p = Math.min(...g), x = Math.max(...g);
        (l == null || p < l) && (l = p), (u == null || x > u) && (u = x);
      }
      var _ = Gv(m);
      _ != null && (l = l == null ? _[0] : Math.min(l, _[0]), u = u == null ? _[1] : Math.max(u, _[1]));
    });
  }), r?.dataKey != null && n.length === 0 && t.forEach((s) => {
    var c = Gv(se(s, r.dataKey));
    c != null && (l = l == null ? c[0] : Math.min(l, c[0]), u = u == null ? c[1] : Math.max(u, c[1]));
  }), ae(l) && ae(u)) return [l, u];
}, Lj = C([
  kc,
  Se,
  kj,
  Al,
  ye,
  gS
], Tc, { memoizeOptions: { resultEqualityCheck: vl } });
function Rj(e) {
  var { value: t } = e;
  if (Ut(t) || t instanceof Date) return t;
}
var Bj = (e, t, r) => {
  var n = e.map(Rj).filter((i) => i != null);
  return r && (t.dataKey == null || t.allowDuplicatedCategory && pm(n)) ? (0, Fy.default)(0, e.length) : t.allowDuplicatedCategory ? n : Array.from(new Set(n));
}, c0 = (e) => e.referenceElements.dots, Gn = (e, t, r) => e.filter((n) => n.ifOverflow === "extendDomain").filter((n) => t === "xAxis" ? n.xAxisId === r : n.yAxisId === r), zj = C([
  c0,
  ye,
  Ui
], Gn), f0 = (e) => e.referenceElements.areas, Fj = C([
  f0,
  ye,
  Ui
], Gn), d0 = (e) => e.referenceElements.lines, Kj = C([
  d0,
  ye,
  Ui
], Gn), v0 = (e, t) => {
  if (e != null) {
    var r = Vt(e.map((n) => t === "xAxis" ? n.x : n.y));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, Wj = C(zj, ye, v0), h0 = (e, t) => {
  if (e != null) {
    var r = Vt(e.flatMap((n) => [t === "xAxis" ? n.x1 : n.y1, t === "xAxis" ? n.x2 : n.y2]));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, Uj = C([Fj, ye], h0);
function qj(e) {
  var t;
  if (e.x != null) return Vt([e.x]);
  var r = (t = e.segment) === null || t === void 0 ? void 0 : t.map((n) => n.x);
  return r == null || r.length === 0 ? [] : Vt(r);
}
function Hj(e) {
  var t;
  if (e.y != null) return Vt([e.y]);
  var r = (t = e.segment) === null || t === void 0 ? void 0 : t.map((n) => n.y);
  return r == null || r.length === 0 ? [] : Vt(r);
}
var p0 = (e, t) => {
  if (e != null) {
    var r = e.flatMap((n) => t === "xAxis" ? qj(n) : Hj(n));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, Vj = C(Wj, C([Kj, ye], p0), Uj, (e, t, r) => xo(e, r, t)), Mc = (e, t, r, n, i, a, o, l) => r ?? xS(t, o === "vertical" && l === "xAxis" || o === "horizontal" && l === "yAxis" ? xo(n, a, i) : xo(a, i), e.allowDataOverflow), Yj = C([
  Se,
  Ic,
  Cc,
  Nj,
  Lj,
  Vj,
  oe,
  ye
], Mc, { memoizeOptions: { resultEqualityCheck: vl } }), Gj = [0, 1], Dc = (e, t, r, n, i, a, o) => {
  if (!((e == null || r == null || r.length === 0) && o === void 0)) {
    var { dataKey: l, type: u } = e, s = wt(t, a);
    if (s && l == null) {
      var c;
      return (0, Fy.default)(0, (c = r?.length) !== null && c !== void 0 ? c : 0);
    }
    return u === "category" ? Bj(n, e, s) : i === "expand" && !s ? Gj : o;
  }
}, Nc = C([
  Se,
  oe,
  kc,
  Xi,
  Ki,
  ye,
  Yj
], Dc), Zt = C([
  Se,
  t0,
  Qs
], Zg), $c = (e, t, r) => {
  var { niceTicks: n } = t;
  if (n !== "none") {
    var i = jc(t), a = Array.isArray(i) && (i[0] === "auto" || i[1] === "auto");
    if ((n === "snap125" || n === "adaptive") && t != null && t.tickCount && Ft(e)) {
      if (a) return av(e, t.tickCount, t.allowDecimals, n);
      if (t.type === "number") return ov(e, t.tickCount, t.allowDecimals, n);
    }
    if (n === "auto" && r === "linear" && t != null && t.tickCount) {
      if (a && Ft(e)) return av(e, t.tickCount, t.allowDecimals, "adaptive");
      if (t.type === "number" && Ft(e)) return ov(e, t.tickCount, t.allowDecimals, "adaptive");
    }
  }
}, Lc = C([
  Nc,
  fn,
  Zt
], $c), Rc = (e, t, r, n) => {
  if (n !== "angleAxis" && e?.type === "number" && Ft(t) && Array.isArray(r) && r.length > 0) {
    var i, a, o = t[0], l = (i = r[0]) !== null && i !== void 0 ? i : 0, u = t[1], s = (a = r[r.length - 1]) !== null && a !== void 0 ? a : 0;
    return [Math.min(o, l), Math.max(u, s)];
  }
  return t;
}, Xj = C([
  Se,
  Nc,
  Lc,
  ye
], Rc), Zj = C(Xi, Se, (e, t) => {
  if (!(!t || t.type !== "number")) {
    var r = 1 / 0, n = Array.from(Vt(e.map((f) => f.value))).sort((f, d) => f - d), i = n[0], a = n[n.length - 1];
    if (i == null || a == null) return 1 / 0;
    var o = a - i;
    if (o === 0) return 1 / 0;
    for (var l = 0; l < n.length - 1; l++) {
      var u = n[l], s = n[l + 1];
      if (!(u == null || s == null)) {
        var c = s - u;
        r = Math.min(r, c);
      }
    }
    return r / o;
  }
}), m0 = C(Zj, oe, Xy, Ne, (e, t, r, n, i) => i, (e, t, r, n, i) => {
  if (!ae(e)) return 0;
  var a = t === "vertical" ? n.height : n.width;
  if (i === "gap") return e * a / 2;
  if (i === "no-gap") {
    var o = Xe(r, e * a), l = e * a / 2;
    return l - o - (l - o) / a * o;
  }
  return 0;
}), Qj = (e, t, r) => {
  var n = pr(e, t);
  return n == null || typeof n.padding != "string" ? 0 : m0(e, "xAxis", t, r, n.padding);
}, Jj = (e, t, r) => {
  var n = mr(e, t);
  return n == null || typeof n.padding != "string" ? 0 : m0(e, "yAxis", t, r, n.padding);
}, e2 = C(pr, Qj, (e, t) => {
  var r, n;
  if (e == null) return {
    left: 0,
    right: 0
  };
  var { padding: i } = e;
  return typeof i == "string" ? {
    left: t,
    right: t
  } : {
    left: ((r = i.left) !== null && r !== void 0 ? r : 0) + t,
    right: ((n = i.right) !== null && n !== void 0 ? n : 0) + t
  };
}), t2 = C(mr, Jj, (e, t) => {
  var r, n;
  if (e == null) return {
    top: 0,
    bottom: 0
  };
  var { padding: i } = e;
  return typeof i == "string" ? {
    top: t,
    bottom: t
  } : {
    top: ((r = i.top) !== null && r !== void 0 ? r : 0) + t,
    bottom: ((n = i.bottom) !== null && n !== void 0 ? n : 0) + t
  };
}), r2 = C([
  Ne,
  e2,
  il,
  nl,
  (e, t, r) => r
], (e, t, r, n, i) => {
  var { padding: a } = n;
  return i ? [a.left, r.width - a.right] : [e.left + t.left, e.left + e.width - t.right];
}), n2 = C([
  Ne,
  oe,
  t2,
  il,
  nl,
  (e, t, r) => r
], (e, t, r, n, i, a) => {
  var { padding: o } = i;
  return a ? [n.height - o.bottom, o.top] : t === "horizontal" ? [e.top + e.height - r.bottom, e.top + r.top] : [e.top + r.top, e.top + e.height - r.bottom];
}), Zi = (e, t, r, n) => {
  var i;
  switch (t) {
    case "xAxis":
      return r2(e, r, n);
    case "yAxis":
      return n2(e, r, n);
    case "zAxis":
      return (i = Pc(e, r)) === null || i === void 0 ? void 0 : i.range;
    case "angleAxis":
      return tg(e);
    case "radiusAxis":
      return rg(e, r);
    default:
      return;
  }
}, y0 = C([Se, Zi], sl), i2 = C([Zt, Xj], ig), Bc = C([
  Se,
  Zt,
  i2,
  y0
], Ol), zc = (e, t, r, n) => {
  if (!(r == null || r.dataKey == null)) {
    var { type: i, scale: a } = r;
    if (wt(e, n) && (i === "number" || a !== "auto")) return t.map((o) => o.value);
  }
}, Fc = C([
  oe,
  Xi,
  fn,
  ye
], zc), Sl = C([Bc], pl), MF = C([Bc], xj), DF = C([Bc, Cj], Qg), NF = C([
  Yn,
  Al,
  ye
], $j);
function g0(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
var El = (e, t) => t, kl = (e, t, r) => r, a2 = C(tl, El, kl, (e, t, r) => e.filter((n) => n.orientation === t).filter((n) => n.mirror === r).sort(g0)), o2 = C(rl, El, kl, (e, t, r) => e.filter((n) => n.orientation === t).filter((n) => n.mirror === r).sort(g0)), b0 = (e, t) => ({
  width: e.width,
  height: t.height
}), l2 = (e, t) => ({
  width: typeof t.width == "number" ? t.width : 60,
  height: e.height
}), w0 = C(Ne, pr, b0), u2 = (e, t, r) => {
  switch (t) {
    case "top":
      return e.top;
    case "bottom":
      return r - e.bottom;
    default:
      return 0;
  }
}, s2 = (e, t, r) => {
  switch (t) {
    case "left":
      return e.left;
    case "right":
      return r - e.right;
    default:
      return 0;
  }
}, c2 = C(vr, Ne, a2, El, kl, (e, t, r, n, i) => {
  var a = {}, o;
  return r.forEach((l) => {
    var u = b0(t, l);
    o == null && (o = u2(t, n, e));
    var s = n === "top" && !i || n === "bottom" && i;
    a[l.id] = o - Number(s) * u.height, o += (s ? -1 : 1) * u.height;
  }), a;
}), f2 = C(dr, Ne, o2, El, kl, (e, t, r, n, i) => {
  var a = {}, o;
  return r.forEach((l) => {
    var u = l2(t, l);
    o == null && (o = s2(t, n, e));
    var s = n === "left" && !i || n === "right" && i;
    a[l.id] = o - Number(s) * u.width, o += (s ? -1 : 1) * u.width;
  }), a;
}), d2 = (e, t) => {
  var r = pr(e, t);
  if (r != null)
    return c2(e, r.orientation, r.mirror);
}, v2 = C([
  Ne,
  pr,
  d2,
  (e, t) => t
], (e, t, r, n) => {
  if (t != null) {
    var i = r?.[n];
    return i == null ? {
      x: e.left,
      y: 0
    } : {
      x: e.left,
      y: i
    };
  }
}), h2 = (e, t) => {
  var r = mr(e, t);
  if (r != null)
    return f2(e, r.orientation, r.mirror);
}, p2 = C([
  Ne,
  mr,
  h2,
  (e, t) => t
], (e, t, r, n) => {
  if (t != null) {
    var i = r?.[n];
    return i == null ? {
      x: 0,
      y: e.top
    } : {
      x: i,
      y: e.top
    };
  }
}), x0 = C(Ne, mr, (e, t) => ({
  width: typeof t.width == "number" ? t.width : 60,
  height: e.height
})), Xv = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return w0(e, r).width;
    case "yAxis":
      return x0(e, r).height;
    default:
      return;
  }
}, _0 = (e, t, r, n) => {
  if (r != null) {
    var { allowDuplicatedCategory: i, type: a, dataKey: o } = r, l = wt(e, n), u = t.map((c) => c.value), s = u.filter((c) => c != null);
    if (o && l && a === "category" && i && pm(s)) return u;
  }
}, Qi = C([
  oe,
  Xi,
  Se,
  ye
], _0), Zv = C([
  oe,
  Sj,
  Zt,
  Sl,
  Qi,
  Fc,
  Zi,
  Lc,
  ye
], (e, t, r, n, i, a, o, l, u) => {
  if (t != null) {
    var s = wt(e, u);
    return {
      angle: t.angle,
      interval: t.interval,
      minTickGap: t.minTickGap,
      orientation: t.orientation,
      tick: t.tick,
      tickCount: t.tickCount,
      tickFormatter: t.tickFormatter,
      ticks: t.ticks,
      type: t.type,
      unit: t.unit,
      axisType: u,
      categoricalDomain: a,
      duplicateDomain: i,
      isCategorical: s,
      niceTicks: l,
      range: o,
      realScaleType: r,
      scale: n
    };
  }
}), P0 = (e, t, r, n, i, a, o, l, u) => {
  if (!(t == null || n == null)) {
    var s = wt(e, u), { type: c, ticks: f, tickCount: d } = t, v = r === "scaleBand" && typeof n.bandwidth == "function" ? n.bandwidth() / 2 : 2, h = c === "category" && n.bandwidth ? n.bandwidth() / v : 0;
    h = u === "angleAxis" && a != null && a.length >= 2 ? ze(a[0] - a[1]) * 2 * h : h;
    var m = f || i;
    return m ? m.map((g, p) => {
      var x = o ? o.indexOf(g) : g, _ = n.map(x);
      return ae(_) ? {
        index: p,
        coordinate: _ + h,
        value: g,
        offset: h
      } : null;
    }).filter(nt) : s && l ? l.map((g, p) => {
      var x = n.map(g);
      return ae(x) ? {
        coordinate: x + h,
        value: g,
        index: p,
        offset: h
      } : null;
    }).filter(nt) : n.ticks ? n.ticks(d).map((g, p) => {
      var x = n.map(g);
      return ae(x) ? {
        coordinate: x + h,
        value: g,
        index: p,
        offset: h
      } : null;
    }).filter(nt) : n.domain().map((g, p) => {
      var x = n.map(g);
      return ae(x) ? {
        coordinate: x + h,
        value: o ? o[g] : g,
        index: p,
        offset: h
      } : null;
    }).filter(nt);
  }
}, O0 = C([
  oe,
  fn,
  Zt,
  Sl,
  Lc,
  Zi,
  Qi,
  Fc,
  ye
], P0), A0 = (e, t, r, n, i, a, o) => {
  if (!(t == null || r == null || n == null || n[0] === n[1])) {
    var l = wt(e, o), { tickCount: u } = t, s = 0;
    return s = o === "angleAxis" && n?.length >= 2 ? ze(n[0] - n[1]) * 2 * s : s, l && a ? a.map((c, f) => {
      var d = r.map(c);
      return ae(d) ? {
        coordinate: d + s,
        value: c,
        index: f,
        offset: s
      } : null;
    }).filter(nt) : r.ticks ? r.ticks(u).map((c, f) => {
      var d = r.map(c);
      return ae(d) ? {
        coordinate: d + s,
        value: c,
        index: f,
        offset: s
      } : null;
    }).filter(nt) : r.domain().map((c, f) => {
      var d = r.map(c);
      return ae(d) ? {
        coordinate: d + s,
        value: i ? i[c] : c,
        index: f,
        offset: s
      } : null;
    }).filter(nt);
  }
}, Yt = C([
  oe,
  fn,
  Sl,
  Zi,
  Qi,
  Fc,
  ye
], A0), Gt = C(Se, Sl, (e, t) => {
  if (!(e == null || t == null))
    return bo(bo({}, e), {}, { scale: t });
}), m2 = C([C([
  Se,
  Zt,
  Nc,
  y0
], Ol)], pl), $F = C((e, t, r) => Pc(e, r), m2, (e, t) => {
  if (!(e == null || t == null))
    return bo(bo({}, e), {}, { scale: t });
}), y2 = C([
  oe,
  tl,
  rl
], (e, t, r) => {
  switch (e) {
    case "horizontal":
      return t.some((n) => n.reversed) ? "right-to-left" : "left-to-right";
    case "vertical":
      return r.some((n) => n.reversed) ? "bottom-to-top" : "top-to-bottom";
    case "centric":
    case "radial":
      return "left-to-right";
    default:
      return;
  }
}), g2 = (e, t, r) => {
  var n;
  return (n = e.renderedTicks[t]) === null || n === void 0 ? void 0 : n[r];
}, LF = C([g2], (e) => {
  if (!(!e || e.length === 0))
    return (t) => {
      var r, n = 1 / 0, i = e[0];
      for (var a of e) {
        var o = Math.abs(a.coordinate - t);
        o < n && (n = o, i = a);
      }
      return (r = i) === null || r === void 0 ? void 0 : r.value;
    };
}), S0 = (e) => e.options.defaultTooltipEventType, E0 = (e) => e.options.validateTooltipEventTypes;
function k0(e, t, r) {
  if (e == null) return t;
  var n = e ? "axis" : "item";
  return r == null ? t : r.includes(n) ? n : t;
}
function Ji(e, t) {
  return k0(t, S0(e), E0(e));
}
function b2(e) {
  return G((t) => Ji(t, e));
}
var j0 = (e, t) => {
  var r, n = Number(t);
  if (!(Ct(n) || t == null))
    return n >= 0 ? e == null || (r = e[n]) === null || r === void 0 ? void 0 : r.value : void 0;
}, w2 = (e) => e.tooltip.settings, xr = {
  active: !1,
  index: null,
  dataKey: void 0,
  graphicalItemId: void 0,
  coordinate: void 0
}, x2 = {
  itemInteraction: {
    click: xr,
    hover: xr
  },
  axisInteraction: {
    click: xr,
    hover: xr
  },
  keyboardInteraction: xr,
  syncInteraction: {
    active: !1,
    index: null,
    dataKey: void 0,
    label: void 0,
    coordinate: void 0,
    sourceViewBox: void 0,
    graphicalItemId: void 0
  },
  tooltipItemPayloads: [],
  settings: {
    shared: void 0,
    trigger: "hover",
    axisId: 0,
    active: !1,
    defaultIndex: void 0
  }
}, I0 = Qe({
  name: "tooltip",
  initialState: x2,
  reducers: {
    addTooltipEntrySettings: {
      reducer(e, t) {
        e.tooltipItemPayloads.push(t.payload);
      },
      prepare: be()
    },
    replaceTooltipEntrySettings: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = gt(e).tooltipItemPayloads.indexOf(r);
        i > -1 && (e.tooltipItemPayloads[i] = n);
      },
      prepare: be()
    },
    removeTooltipEntrySettings: {
      reducer(e, t) {
        var r = gt(e).tooltipItemPayloads.indexOf(t.payload);
        r > -1 && e.tooltipItemPayloads.splice(r, 1);
      },
      prepare: be()
    },
    setTooltipSettingsState(e, t) {
      e.settings = t.payload;
    },
    setActiveMouseOverItemIndex(e, t) {
      e.syncInteraction.active = !1, e.syncInteraction.sourceViewBox = void 0, e.keyboardInteraction.active = !1, e.itemInteraction.hover.active = !0, e.itemInteraction.hover.index = t.payload.activeIndex, e.itemInteraction.hover.dataKey = t.payload.activeDataKey, e.itemInteraction.hover.graphicalItemId = t.payload.activeGraphicalItemId, e.itemInteraction.hover.coordinate = t.payload.activeCoordinate;
    },
    mouseLeaveChart(e) {
      e.itemInteraction.hover.active = !1, e.axisInteraction.hover.active = !1;
    },
    mouseLeaveItem(e) {
      e.itemInteraction.hover.active = !1;
    },
    setActiveClickItemIndex(e, t) {
      e.syncInteraction.active = !1, e.syncInteraction.sourceViewBox = void 0, e.itemInteraction.click.active = !0, e.keyboardInteraction.active = !1, e.itemInteraction.click.index = t.payload.activeIndex, e.itemInteraction.click.dataKey = t.payload.activeDataKey, e.itemInteraction.click.graphicalItemId = t.payload.activeGraphicalItemId, e.itemInteraction.click.coordinate = t.payload.activeCoordinate;
    },
    setMouseOverAxisIndex(e, t) {
      e.syncInteraction.active = !1, e.syncInteraction.sourceViewBox = void 0, e.axisInteraction.hover.active = !0, e.keyboardInteraction.active = !1, e.axisInteraction.hover.index = t.payload.activeIndex, e.axisInteraction.hover.dataKey = t.payload.activeDataKey, e.axisInteraction.hover.coordinate = t.payload.activeCoordinate;
    },
    setMouseClickAxisIndex(e, t) {
      e.syncInteraction.active = !1, e.syncInteraction.sourceViewBox = void 0, e.keyboardInteraction.active = !1, e.axisInteraction.click.active = !0, e.axisInteraction.click.index = t.payload.activeIndex, e.axisInteraction.click.dataKey = t.payload.activeDataKey, e.axisInteraction.click.coordinate = t.payload.activeCoordinate;
    },
    setSyncInteraction(e, t) {
      e.syncInteraction = t.payload;
    },
    setKeyboardInteraction(e, t) {
      e.keyboardInteraction.active = t.payload.active, e.keyboardInteraction.index = t.payload.activeIndex, e.keyboardInteraction.coordinate = t.payload.activeCoordinate;
    }
  }
}), { addTooltipEntrySettings: _2, replaceTooltipEntrySettings: P2, removeTooltipEntrySettings: O2, setTooltipSettingsState: A2, setActiveMouseOverItemIndex: C0, mouseLeaveItem: S2, mouseLeaveChart: T0, setActiveClickItemIndex: E2, setMouseOverAxisIndex: M0, setMouseClickAxisIndex: k2, setSyncInteraction: hi, setKeyboardInteraction: _o } = I0.actions, j2 = I0.reducer;
function Qv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function _a(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Qv(Object(r), !0).forEach(function(n) {
      I2(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Qv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function I2(e, t, r) {
  return (t = C2(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function C2(e) {
  var t = T2(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function T2(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function M2(e, t, r) {
  return t === "axis" ? r === "click" ? e.axisInteraction.click : e.axisInteraction.hover : r === "click" ? e.itemInteraction.click : e.itemInteraction.hover;
}
function D2(e) {
  return e.index != null;
}
var D0 = (e, t, r, n) => {
  if (t == null) return xr;
  var i = M2(e, t, r);
  if (i == null) return xr;
  if (i.active) return i;
  if (e.keyboardInteraction.active) return e.keyboardInteraction;
  if (e.syncInteraction.active && e.syncInteraction.index != null) return e.syncInteraction;
  var a = e.settings.active === !0;
  if (D2(i)) {
    if (a) return _a(_a({}, i), {}, { active: !0 });
  } else if (n != null) return {
    active: !0,
    coordinate: void 0,
    dataKey: void 0,
    index: n,
    graphicalItemId: void 0
  };
  return _a(_a({}, xr), {}, { coordinate: i.coordinate });
};
function N2(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (e instanceof Date) {
    var t = e.valueOf();
    return Number.isFinite(t) ? t : void 0;
  }
  var r = Number(e);
  return Number.isFinite(r) ? r : void 0;
}
function $2(e, t) {
  var r = N2(e), n = t[0], i = t[1];
  return r === void 0 ? !1 : r >= Math.min(n, i) && r <= Math.max(n, i);
}
function L2(e, t, r) {
  if (r == null || t == null) return !0;
  var n = se(e, t);
  return n == null || !Ft(r) ? !0 : $2(n, r);
}
var mi = (e, t, r, n) => {
  var i = e?.index;
  if (i == null) return null;
  var a = Number(i);
  if (!ae(a)) return i;
  var o = 0, l = 1 / 0;
  t.length > 0 && (l = t.length - 1);
  var u = Math.max(o, Math.min(a, l)), s = t[u];
  return s == null || L2(s, r, n) ? String(u) : null;
}, N0 = (e, t, r, n, i, a, o) => {
  if (a != null) {
    var l = o[0], u = l?.getPosition(a);
    if (u != null) return u;
    var s = i?.[Number(a)];
    if (s)
      return r === "horizontal" ? {
        x: s.coordinate,
        y: (n.top + t) / 2
      } : {
        x: (n.left + e) / 2,
        y: s.coordinate
      };
  }
}, $0 = (e, t, r, n) => {
  if (t === "axis") return e.tooltipItemPayloads;
  if (e.tooltipItemPayloads.length === 0) return [];
  var i;
  if (r === "hover" ? i = e.itemInteraction.hover.graphicalItemId : i = e.itemInteraction.click.graphicalItemId, e.syncInteraction.active && i == null) return e.tooltipItemPayloads;
  if (i == null && (n != null || e.keyboardInteraction.active)) {
    var a = e.tooltipItemPayloads[0];
    return a != null ? [a] : [];
  }
  return e.tooltipItemPayloads.filter((o) => {
    var l;
    return ((l = o.settings) === null || l === void 0 ? void 0 : l.graphicalItemId) === i;
  });
}, L0 = (e) => e.options.tooltipPayloadSearcher, Xn = (e) => e.tooltip;
function Jv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function eh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Jv(Object(r), !0).forEach(function(n) {
      R2(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Jv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function R2(e, t, r) {
  return (t = B2(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function B2(e) {
  var t = z2(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function z2(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function F2(e) {
  if (typeof e == "string" || typeof e == "number") return e;
}
function K2(e) {
  if (typeof e == "string" || typeof e == "number" || typeof e == "boolean") return e;
}
function W2(e) {
  if (typeof e == "string" || typeof e == "number") return e;
  if (typeof e == "function") return (t) => e(t);
}
function th(e) {
  if (typeof e == "string") return e;
}
function U2(e) {
  if (!(e == null || typeof e != "object"))
    return {
      name: "name" in e ? F2(e.name) : void 0,
      unit: "unit" in e ? K2(e.unit) : void 0,
      dataKey: "dataKey" in e ? W2(e.dataKey) : void 0,
      payload: "payload" in e ? e.payload : void 0,
      color: "color" in e ? th(e.color) : void 0,
      fill: "fill" in e ? th(e.fill) : void 0
    };
}
function q2(e, t) {
  return e ?? t;
}
var R0 = (e, t, r, n, i, a, o) => {
  if (!(t == null || a == null)) {
    var { chartData: l, computedData: u, dataStartIndex: s, dataEndIndex: c } = r;
    return e.reduce((f, d) => {
      var v, { dataDefinedOnItem: h, settings: m } = d, g = q2(h, l), p = Array.isArray(g) ? sy(g, s, c) : g, x = (v = m?.dataKey) !== null && v !== void 0 ? v : n, _ = m?.nameKey, P;
      if (n && Array.isArray(p) && !Array.isArray(p[0]) && o === "axis" ? P = mm(p, n, i) : P = a(p, t, u, _), Array.isArray(P)) P.forEach((O) => {
        var j, T, M = U2(O), F = M?.name, D = M?.dataKey, L = M?.payload, $ = eh(eh({}, m), {}, {
          name: F,
          unit: M?.unit,
          color: (j = M?.color) !== null && j !== void 0 ? j : m?.color,
          fill: (T = M?.fill) !== null && T !== void 0 ? T : m?.fill
        });
        f.push(ad({
          tooltipEntrySettings: $,
          dataKey: D,
          payload: L,
          value: se(L, D),
          name: F == null ? void 0 : String(F)
        }));
      });
      else {
        var A;
        f.push(ad({
          tooltipEntrySettings: m,
          dataKey: x,
          payload: P,
          value: se(P, x),
          name: (A = se(P, _)) !== null && A !== void 0 ? A : m?.name
        }));
      }
      return f;
    }, []);
  }
}, Kc = C([
  Le,
  t0,
  Qs
], Zg), H2 = C([(e) => e.graphicalItems.cartesianItems, (e) => e.graphicalItems.polarItems], (e, t) => [...e, ...t]), V2 = C([Fe, Hn], Oc), dn = C([
  H2,
  Le,
  V2
], Ac, { memoizeOptions: { resultEqualityCheck: hl } }), Y2 = C([dn], (e) => e.filter(dl)), B0 = C([dn], Sc, { memoizeOptions: { resultEqualityCheck: hl } }), G2 = C([dn], (e) => e.some((t) => !t.data)), en = C([B0, Nt], Ec), X2 = C([
  Y2,
  Nt,
  Le
], ng), Wc = C([
  en,
  Le,
  dn,
  Nt,
  G2,
  B0
], o0), z0 = C([Le], jc), F0 = C([z0, C([Le], (e) => e.allowDataOverflow)], Wy), Z2 = C([
  C([
    X2,
    C([dn], (e) => e.filter(dl)),
    Ki,
    Zy
  ], u0),
  Nt,
  Fe,
  F0
], s0), Q2 = C([
  en,
  Le,
  C([dn], n0),
  Al,
  Fe,
  wS
], Tc, { memoizeOptions: { resultEqualityCheck: vl } }), J2 = C([C([
  c0,
  Fe,
  Hn
], Gn), Fe], v0), eI = C([C([
  f0,
  Fe,
  Hn
], Gn), Fe], h0), tI = C([
  Le,
  z0,
  F0,
  Z2,
  Q2,
  C([
    J2,
    C([C([
      d0,
      Fe,
      Hn
    ], Gn), Fe], p0),
    eI
  ], xo),
  oe,
  Fe
], Mc), Bn = C([
  Le,
  oe,
  en,
  Wc,
  Ki,
  Fe,
  tI
], Dc), rI = C([
  Bn,
  Le,
  Kc
], $c), nI = C([
  Le,
  Bn,
  rI,
  Fe
], Rc), K0 = (e) => Zi(e, Fe(e), Hn(e), !1), W0 = C([Le, K0], sl), iI = C([
  Le,
  Kc,
  nI,
  W0
], Ol), U0 = C([iI], pl), aI = C([
  oe,
  Wc,
  Le,
  Fe
], _0), oI = C([
  oe,
  Wc,
  Le,
  Fe
], zc), lI = (e, t, r, n, i, a, o, l) => {
  if (t) {
    var { type: u } = t, s = wt(e, l);
    if (n) {
      var c = r === "scaleBand" && n.bandwidth ? n.bandwidth() / 2 : 2, f = u === "category" && n.bandwidth ? n.bandwidth() / c : 0;
      return f = l === "angleAxis" && i != null && i?.length >= 2 ? ze(i[0] - i[1]) * 2 * f : f, s && o ? o.map((d, v) => {
        var h = n.map(d);
        return ae(h) ? {
          coordinate: h + f,
          value: d,
          index: v,
          offset: f
        } : null;
      }).filter(nt) : n.domain().map((d, v) => {
        var h = n.map(d);
        return ae(h) ? {
          coordinate: h + f,
          value: a ? a[d] : d,
          index: v,
          offset: f
        } : null;
      }).filter(nt);
    }
  }
}, yr = C([
  oe,
  Le,
  Kc,
  U0,
  K0,
  aI,
  oI,
  Fe
], lI), Uc = C([
  S0,
  E0,
  w2
], (e, t, r) => k0(r.shared, e, t)), q0 = (e) => e.tooltip.settings.trigger, qc = (e) => e.tooltip.settings.defaultIndex, ea = C([
  Xn,
  Uc,
  q0,
  qc
], D0), kr = C([
  ea,
  en,
  Rn,
  Bn
], mi), H0 = C([yr, kr], j0), Hc = C([ea], (e) => {
  if (e)
    return e.dataKey;
}), V0 = C([ea], (e) => {
  if (e)
    return e.graphicalItemId;
}), Y0 = C([
  Xn,
  Uc,
  q0,
  qc
], $0), uI = C([
  dr,
  vr,
  oe,
  Ne,
  yr,
  qc,
  Y0
], N0), sI = C([ea, uI], (e, t) => e != null && e.coordinate ? e.coordinate : t), cI = C([ea], (e) => {
  var t;
  return (t = e?.active) !== null && t !== void 0 ? t : !1;
}), fI = C([
  Y0,
  kr,
  Nt,
  Rn,
  H0,
  L0,
  Uc
], R0), dI = C([fI], (e) => {
  if (e != null) {
    var t = e.map((r) => r.payload).filter((r) => r != null);
    return Array.from(new Set(t));
  }
});
function rh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function nh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? rh(Object(r), !0).forEach(function(n) {
      vI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : rh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function vI(e, t, r) {
  return (t = hI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function hI(e) {
  var t = pI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function pI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var mI = () => G(Le), yI = () => {
  var e = mI(), t = G(yr), r = G(U0);
  return Ht(!e || !r ? void 0 : nh(nh({}, e), {}, { scale: r }), t);
};
function ih(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function mn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ih(Object(r), !0).forEach(function(n) {
      gI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ih(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function gI(e, t, r) {
  return (t = bI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function bI(e) {
  var t = wI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function wI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var xI = (e, t, r, n) => {
  var i = t.find((a) => a && a.index === r);
  if (i) {
    if (e === "horizontal") return {
      x: i.coordinate,
      y: n.relativeY
    };
    if (e === "vertical") return {
      x: n.relativeX,
      y: i.coordinate
    };
  }
  return {
    x: 0,
    y: 0
  };
}, _I = (e, t, r, n) => {
  var i = t.find((s) => s && s.index === r);
  if (i) {
    if (e === "centric") {
      var a = i.coordinate, { radius: o } = n;
      return mn(mn(mn({}, n), de(n.cx, n.cy, o, a)), {}, {
        angle: a,
        radius: o
      });
    }
    var l = i.coordinate, { angle: u } = n;
    return mn(mn(mn({}, n), de(n.cx, n.cy, l, u)), {}, {
      angle: u,
      radius: l
    });
  }
  return {
    angle: 0,
    clockWise: !1,
    cx: 0,
    cy: 0,
    endAngle: 0,
    innerRadius: 0,
    outerRadius: 0,
    radius: 0,
    startAngle: 0,
    x: 0,
    y: 0
  };
};
function PI(e, t) {
  var { relativeX: r, relativeY: n } = e;
  return r >= t.left && r <= t.left + t.width && n >= t.top && n <= t.top + t.height;
}
var G0 = (e, t, r, n, i) => {
  var a, o = (a = t?.length) !== null && a !== void 0 ? a : 0;
  if (o <= 1 || e == null) return 0;
  if (n === "angleAxis" && i != null && Math.abs(Math.abs(i[1] - i[0]) - 360) <= 1e-6) for (var l = 0; l < o; l++) {
    var u, s, c, f, d, v = l > 0 ? (u = r[l - 1]) === null || u === void 0 ? void 0 : u.coordinate : (s = r[o - 1]) === null || s === void 0 ? void 0 : s.coordinate, h = (c = r[l]) === null || c === void 0 ? void 0 : c.coordinate, m = l >= o - 1 ? (f = r[0]) === null || f === void 0 ? void 0 : f.coordinate : (d = r[l + 1]) === null || d === void 0 ? void 0 : d.coordinate, g = void 0;
    if (!(v == null || h == null || m == null))
      if (ze(h - v) !== ze(m - h)) {
        var p = [];
        if (ze(m - h) === ze(i[1] - i[0])) {
          g = m;
          var x = h + i[1] - i[0];
          p[0] = Math.min(x, (x + v) / 2), p[1] = Math.max(x, (x + v) / 2);
        } else {
          g = v;
          var _ = m + i[1] - i[0];
          p[0] = Math.min(h, (_ + h) / 2), p[1] = Math.max(h, (_ + h) / 2);
        }
        var P = [Math.min(h, (g + h) / 2), Math.max(h, (g + h) / 2)];
        if (e > P[0] && e <= P[1] || e >= p[0] && e <= p[1]) {
          var A;
          return (A = r[l]) === null || A === void 0 ? void 0 : A.index;
        }
      } else {
        var O = Math.min(v, m), j = Math.max(v, m);
        if (e > (O + h) / 2 && e <= (j + h) / 2) {
          var T;
          return (T = r[l]) === null || T === void 0 ? void 0 : T.index;
        }
      }
  }
  else if (t) for (var M = 0; M < o; M++) {
    var F = t[M];
    if (F != null) {
      var D = t[M + 1], L = t[M - 1];
      if (M === 0 && D != null && e <= (F.coordinate + D.coordinate) / 2 || M === o - 1 && L != null && e > (F.coordinate + L.coordinate) / 2 || M > 0 && M < o - 1 && L != null && D != null && e > (F.coordinate + L.coordinate) / 2 && e <= (F.coordinate + D.coordinate) / 2) return F.index;
    }
  }
  return -1;
}, X0 = () => G(Qs), Vc = (e, t) => t, Z0 = (e, t, r) => r, Yc = (e, t, r, n) => n, OI = C(yr, (e) => (0, qo.default)(e, (t) => t.coordinate)), Gc = C([
  Xn,
  Vc,
  Z0,
  Yc
], D0), Xc = C([
  Gc,
  en,
  Rn,
  Bn
], mi), AI = (e, t, r) => {
  if (t != null) {
    var n = Xn(e);
    return t === "axis" ? r === "hover" ? n.axisInteraction.hover.dataKey : n.axisInteraction.click.dataKey : r === "hover" ? n.itemInteraction.hover.dataKey : n.itemInteraction.click.dataKey;
  }
}, Q0 = C([
  Xn,
  Vc,
  Z0,
  Yc
], $0), Po = C([
  dr,
  vr,
  oe,
  Ne,
  yr,
  Yc,
  Q0
], N0), SI = C([Gc, Po], (e, t) => {
  var r;
  return (r = e.coordinate) !== null && r !== void 0 ? r : t;
}), J0 = C([yr, Xc], j0), EI = C([
  Q0,
  Xc,
  Nt,
  Rn,
  J0,
  L0,
  Vc
], R0), kI = C([Gc, Xc], (e, t) => ({
  isActive: e.active && t != null,
  activeIndex: t
})), jI = (e, t, r, n, i, a, o) => {
  if (!(!e || !r || !n || !i) && PI(e, o)) {
    var l = G0(_P(e, t), a, i, r, n), u = xI(t, i, l, e);
    return {
      activeIndex: String(l),
      activeCoordinate: u
    };
  }
}, II = (e, t, r, n, i, a, o) => {
  if (!(!e || !n || !i || !a || !r)) {
    var l = sS(e, r);
    if (l) {
      var u = G0(PP(l, t), o, a, n, i), s = _I(t, a, u, l);
      return {
        activeIndex: String(u),
        activeCoordinate: s
      };
    }
  }
}, CI = (e, t, r, n, i, a, o, l) => {
  if (!(!e || !t || !n || !i || !a))
    return t === "horizontal" || t === "vertical" ? jI(e, t, n, i, a, o, l) : II(e, t, r, n, i, a, o);
}, TI = C((e) => e.zIndex.zIndexMap, (e, t) => t, (e, t, r) => r, (e, t, r) => {
  if (t != null) {
    var n = e[t];
    if (n != null)
      return r ? n.panoramaElement : n.element;
  }
}), MI = C((e) => e.zIndex.zIndexMap, (e) => {
  var t = Object.keys(e).map((r) => parseInt(r, 10)).concat(Object.values(we));
  return Array.from(new Set(t)).sort((r, n) => r - n);
}, { memoizeOptions: { resultEqualityCheck: NS } });
function ah(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function oh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ah(Object(r), !0).forEach(function(n) {
      DI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ah(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function DI(e, t, r) {
  return (t = NI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function NI(e) {
  var t = $I(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function $I(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var LI = { zIndexMap: Object.values(we).reduce((e, t) => oh(oh({}, e), {}, { [t]: {
  element: void 0,
  panoramaElement: void 0,
  consumers: 0
} }), {}) }, RI = new Set(Object.values(we));
function BI(e) {
  return RI.has(e);
}
var eb = Qe({
  name: "zIndex",
  initialState: LI,
  reducers: {
    registerZIndexPortal: {
      reducer: (e, t) => {
        var { zIndex: r } = t.payload;
        e.zIndexMap[r] ? e.zIndexMap[r].consumers += 1 : e.zIndexMap[r] = {
          consumers: 1,
          element: void 0,
          panoramaElement: void 0
        };
      },
      prepare: be()
    },
    unregisterZIndexPortal: {
      reducer: (e, t) => {
        var { zIndex: r } = t.payload;
        e.zIndexMap[r] && (e.zIndexMap[r].consumers -= 1, e.zIndexMap[r].consumers <= 0 && !BI(r) && delete e.zIndexMap[r]);
      },
      prepare: be()
    },
    registerZIndexPortalElement: {
      reducer: (e, t) => {
        var { zIndex: r, element: n, isPanorama: i } = t.payload;
        e.zIndexMap[r] ? i ? e.zIndexMap[r].panoramaElement = n : e.zIndexMap[r].element = n : e.zIndexMap[r] = {
          consumers: 0,
          element: i ? void 0 : n,
          panoramaElement: i ? n : void 0
        };
      },
      prepare: be()
    },
    unregisterZIndexPortalElement: {
      reducer: (e, t) => {
        var { zIndex: r } = t.payload;
        e.zIndexMap[r] && (t.payload.isPanorama ? e.zIndexMap[r].panoramaElement = void 0 : e.zIndexMap[r].element = void 0);
      },
      prepare: be()
    }
  }
}), { registerZIndexPortal: zI, unregisterZIndexPortal: ou, registerZIndexPortalElement: FI, unregisterZIndexPortalElement: KI } = eb.actions, WI = eb.reducer;
function Re(e) {
  var { zIndex: t, children: r } = e, n = tO() && t !== void 0 && t !== 0, i = Ce(), a = re(void 0), o = re(/* @__PURE__ */ new Set()), l = he(), u = G((c) => TI(c, t, i));
  if (Ke(() => {
    if (!n) {
      var c = o.current;
      c.forEach((d) => {
        l(ou({ zIndex: d }));
      }), c.clear(), a.current = void 0;
      return;
    }
    if (o.current.has(t) || (l(zI({ zIndex: t })), o.current.add(t)), u) {
      a.current = u;
      var f = o.current;
      f.forEach((d) => {
        d !== t && (l(ou({ zIndex: d })), f.delete(d));
      });
    }
  }, [
    l,
    t,
    n,
    u
  ]), Ke(() => {
    var c = o.current;
    return () => {
      c.forEach((f) => {
        l(ou({ zIndex: f }));
      }), c.clear();
    };
  }, [l]), !n) return r;
  var s = u ?? a.current;
  return s ? /* @__PURE__ */ bs(r, s) : null;
}
function rs() {
  return rs = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, rs.apply(null, arguments);
}
function lh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Pa(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? lh(Object(r), !0).forEach(function(n) {
      UI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : lh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function UI(e, t, r) {
  return (t = qI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function qI(e) {
  var t = HI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function HI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function VI(e) {
  var { cursor: t, cursorComp: r, cursorProps: n } = e;
  return /* @__PURE__ */ lt(t) ? /* @__PURE__ */ zn(t, n) : /* @__PURE__ */ Up(r, n);
}
function YI(e) {
  var t, { coordinate: r, payload: n, index: i, offset: a, tooltipAxisBandSize: o, layout: l, cursor: u, tooltipEventType: s, chartName: c } = e, f = r, d = n, v = i;
  if (!u || !f || c !== "ScatterChart" && s !== "axis") return null;
  var h, m, g;
  if (c === "ScatterChart")
    h = f, m = OA, g = we.cursorLine;
  else if (c === "BarChart")
    h = AA(l, f, a, o), m = $y, g = we.cursorRectangle;
  else if (l === "radial" && gm(f)) {
    var { cx: p, cy: x, radius: _, startAngle: P, endAngle: A } = Ry(f);
    h = {
      cx: p,
      cy: x,
      startAngle: P,
      endAngle: A,
      innerRadius: _,
      outerRadius: _
    }, m = zy, g = we.cursorLine;
  } else
    h = { points: vS(l, f, a) }, m = En, g = we.cursorLine;
  var O = typeof u == "object" && "className" in u ? u.className : void 0, j = Pa(Pa(Pa(Pa({
    stroke: "#ccc",
    pointerEvents: "none"
  }, a), h), lr(u)), {}, {
    payload: d,
    payloadIndex: v,
    className: ie("recharts-tooltip-cursor", O)
  });
  return /* @__PURE__ */ y.createElement(Re, { zIndex: (t = e.zIndex) !== null && t !== void 0 ? t : g }, /* @__PURE__ */ y.createElement(VI, {
    cursor: u,
    cursorComp: m,
    cursorProps: j
  }));
}
function GI(e) {
  var t = yI(), r = gy(), n = Cr(), i = X0();
  return t == null || r == null || n == null || i == null ? null : /* @__PURE__ */ y.createElement(YI, rs({}, e, {
    offset: r,
    layout: n,
    tooltipAxisBandSize: t,
    chartName: i
  }));
}
var tb = /* @__PURE__ */ at(null), XI = () => dt(tb), ZI = /* @__PURE__ */ J(((e, t) => {
  var r = Object.prototype.hasOwnProperty, n = "~";
  function i() {
  }
  Object.create && (i.prototype = /* @__PURE__ */ Object.create(null), new i().__proto__ || (n = !1));
  function a(s, c, f) {
    this.fn = s, this.context = c, this.once = f || !1;
  }
  function o(s, c, f, d, v) {
    if (typeof f != "function") throw new TypeError("The listener must be a function");
    var h = new a(f, d || s, v), m = n ? n + c : c;
    return s._events[m] ? s._events[m].fn ? s._events[m] = [s._events[m], h] : s._events[m].push(h) : (s._events[m] = h, s._eventsCount++), s;
  }
  function l(s, c) {
    --s._eventsCount === 0 ? s._events = new i() : delete s._events[c];
  }
  function u() {
    this._events = new i(), this._eventsCount = 0;
  }
  u.prototype.eventNames = function() {
    var c = [], f, d;
    if (this._eventsCount === 0) return c;
    for (d in f = this._events) r.call(f, d) && c.push(n ? d.slice(1) : d);
    return Object.getOwnPropertySymbols ? c.concat(Object.getOwnPropertySymbols(f)) : c;
  }, u.prototype.listeners = function(c) {
    var f = n ? n + c : c, d = this._events[f];
    if (!d) return [];
    if (d.fn) return [d.fn];
    for (var v = 0, h = d.length, m = new Array(h); v < h; v++) m[v] = d[v].fn;
    return m;
  }, u.prototype.listenerCount = function(c) {
    var f = n ? n + c : c, d = this._events[f];
    return d ? d.fn ? 1 : d.length : 0;
  }, u.prototype.emit = function(c, f, d, v, h, m) {
    var g = n ? n + c : c;
    if (!this._events[g]) return !1;
    var p = this._events[g], x = arguments.length, _, P;
    if (p.fn) {
      switch (p.once && this.removeListener(c, p.fn, void 0, !0), x) {
        case 1:
          return p.fn.call(p.context), !0;
        case 2:
          return p.fn.call(p.context, f), !0;
        case 3:
          return p.fn.call(p.context, f, d), !0;
        case 4:
          return p.fn.call(p.context, f, d, v), !0;
        case 5:
          return p.fn.call(p.context, f, d, v, h), !0;
        case 6:
          return p.fn.call(p.context, f, d, v, h, m), !0;
      }
      for (P = 1, _ = new Array(x - 1); P < x; P++) _[P - 1] = arguments[P];
      p.fn.apply(p.context, _);
    } else {
      var A = p.length, O;
      for (P = 0; P < A; P++)
        switch (p[P].once && this.removeListener(c, p[P].fn, void 0, !0), x) {
          case 1:
            p[P].fn.call(p[P].context);
            break;
          case 2:
            p[P].fn.call(p[P].context, f);
            break;
          case 3:
            p[P].fn.call(p[P].context, f, d);
            break;
          case 4:
            p[P].fn.call(p[P].context, f, d, v);
            break;
          default:
            if (!_) for (O = 1, _ = new Array(x - 1); O < x; O++) _[O - 1] = arguments[O];
            p[P].fn.apply(p[P].context, _);
        }
    }
    return !0;
  }, u.prototype.on = function(c, f, d) {
    return o(this, c, f, d, !1);
  }, u.prototype.once = function(c, f, d) {
    return o(this, c, f, d, !0);
  }, u.prototype.removeListener = function(c, f, d, v) {
    var h = n ? n + c : c;
    if (!this._events[h]) return this;
    if (!f)
      return l(this, h), this;
    var m = this._events[h];
    if (m.fn)
      m.fn === f && (!v || m.once) && (!d || m.context === d) && l(this, h);
    else {
      for (var g = 0, p = [], x = m.length; g < x; g++) (m[g].fn !== f || v && !m[g].once || d && m[g].context !== d) && p.push(m[g]);
      p.length ? this._events[h] = p.length === 1 ? p[0] : p : l(this, h);
    }
    return this;
  }, u.prototype.removeAllListeners = function(c) {
    var f;
    return c ? (f = n ? n + c : c, this._events[f] && l(this, f)) : (this._events = new i(), this._eventsCount = 0), this;
  }, u.prototype.off = u.prototype.removeListener, u.prototype.addListener = u.prototype.on, u.prefixed = n, u.EventEmitter = u, typeof t < "u" && (t.exports = u);
})), QI = /* @__PURE__ */ Mt(ZI(), 1), JI = QI.default, Ci = new JI(), ns = "recharts.syncEvent.tooltip", uh = "recharts.syncEvent.brush", ta = (e, t) => {
  if (t && Array.isArray(e)) {
    var r = Number.parseInt(t, 10);
    if (!Ct(r))
      return e[r];
  }
}, rb = Qe({
  name: "options",
  initialState: {
    chartName: "",
    tooltipPayloadSearcher: () => {
    },
    eventEmitter: void 0,
    defaultTooltipEventType: "axis"
  },
  reducers: { createEventEmitter: (e) => {
    e.eventEmitter == null && (e.eventEmitter = /* @__PURE__ */ Symbol("rechartsEventEmitter"));
  } }
}), eC = rb.reducer, { createEventEmitter: tC } = rb.actions;
function rC(e) {
  return e.tooltip.syncInteraction;
}
var nC = {
  chartData: void 0,
  computedData: void 0,
  dataStartIndex: 0,
  dataEndIndex: 0
}, nb = Qe({
  name: "chartData",
  initialState: nC,
  reducers: {
    setChartData(e, t) {
      if (e.chartData = t.payload, t.payload == null) {
        e.dataStartIndex = 0, e.dataEndIndex = 0;
        return;
      }
      t.payload.length > 0 && e.dataEndIndex !== t.payload.length - 1 && (e.dataEndIndex = t.payload.length - 1);
    },
    setComputedData(e, t) {
      e.computedData = t.payload;
    },
    setDataStartEndIndexes(e, t) {
      var { startIndex: r, endIndex: n } = t.payload;
      r != null && (e.dataStartIndex = r), n != null && (e.dataEndIndex = n);
    }
  }
}), { setChartData: sh, setDataStartEndIndexes: iC, setComputedData: RF } = nb.actions, aC = nb.reducer, oC = ["x", "y"];
function ch(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function yn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ch(Object(r), !0).forEach(function(n) {
      lC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ch(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function lC(e, t, r) {
  return (t = uC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function uC(e) {
  var t = sC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function sC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function cC(e, t) {
  if (e == null) return {};
  var r, n, i = fC(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function fC(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function dC() {
  var e = G(Js), t = G(ec), r = he(), n = G(Qy), i = G(yr), a = Cr(), o = al();
  xe(() => {
    if (e == null) return Dt;
    var l = (u, s, c) => {
      if (t !== c && e === u) {
        if (s.payload.active === !1) {
          r(hi({
            active: !1,
            coordinate: void 0,
            dataKey: void 0,
            index: null,
            label: void 0,
            sourceViewBox: void 0,
            graphicalItemId: void 0
          }));
          return;
        }
        if (n === "index") {
          var f;
          if (o && s !== null && s !== void 0 && (f = s.payload) !== null && f !== void 0 && f.coordinate && s.payload.sourceViewBox) {
            var d = s.payload.coordinate, { x: v, y: h } = d, m = cC(d, oC), { x: g, y: p, width: x, height: _ } = s.payload.sourceViewBox, P = yn(yn({}, m), {}, {
              x: o.x + (x ? (v - g) / x : 0) * o.width,
              y: o.y + (_ ? (h - p) / _ : 0) * o.height
            });
            r(yn(yn({}, s), {}, { payload: yn(yn({}, s.payload), {}, { coordinate: P }) }));
          } else r(s);
          return;
        }
        if (i != null) {
          var A;
          typeof n == "function" ? A = i[n(i, {
            activeTooltipIndex: s.payload.index == null ? void 0 : Number(s.payload.index),
            isTooltipActive: s.payload.active,
            activeIndex: s.payload.index == null ? void 0 : Number(s.payload.index),
            activeLabel: s.payload.label,
            activeDataKey: s.payload.dataKey,
            activeCoordinate: s.payload.coordinate
          })] : n === "value" && (A = i.find((L) => String(L.value) === s.payload.label));
          var { coordinate: O } = s.payload;
          if (O == null || o == null) {
            r(hi({
              active: !1,
              coordinate: void 0,
              dataKey: void 0,
              index: null,
              label: void 0,
              sourceViewBox: void 0,
              graphicalItemId: void 0
            }));
            return;
          }
          if (A == null) {
            r(hi({
              active: !1,
              coordinate: void 0,
              dataKey: void 0,
              index: null,
              label: void 0,
              sourceViewBox: s.payload.sourceViewBox,
              graphicalItemId: void 0
            }));
            return;
          }
          var { x: j, y: T } = O, M = Math.min(j, o.x + o.width), F = Math.min(T, o.y + o.height), D = {
            x: a === "horizontal" ? A.coordinate : M,
            y: a === "horizontal" ? F : A.coordinate
          };
          r(hi({
            active: s.payload.active,
            coordinate: D,
            dataKey: s.payload.dataKey,
            index: String(A.index),
            label: s.payload.label,
            sourceViewBox: s.payload.sourceViewBox,
            graphicalItemId: s.payload.graphicalItemId
          }));
        }
      }
    };
    return Ci.on(ns, l), () => {
      Ci.off(ns, l);
    };
  }, [
    G((l) => l.rootProps.className),
    r,
    t,
    e,
    n,
    i,
    a,
    o
  ]);
}
function vC() {
  var e = G(Js), t = G(ec), r = he();
  xe(() => {
    if (e == null) return Dt;
    var n = (i, a, o) => {
      t !== o && e === i && r(iC(a));
    };
    return Ci.on(uh, n), () => {
      Ci.off(uh, n);
    };
  }, [
    r,
    t,
    e
  ]);
}
function hC() {
  var e = he();
  xe(() => {
    e(tC());
  }, [e]), dC(), vC();
}
function pC(e, t, r, n, i, a) {
  var o = G((h) => AI(h, e, t)), l = G(V0), u = G(ec), s = G(Js), c = G(Qy), f = G(rC), d = f?.sourceViewBox != null, v = al();
  xe(() => {
    if (!d && s != null && u != null) {
      var h = hi({
        active: a,
        coordinate: r,
        dataKey: o,
        index: i,
        label: typeof n == "number" ? String(n) : n,
        sourceViewBox: v,
        graphicalItemId: l
      });
      Ci.emit(ns, s, h, u);
    }
  }, [
    d,
    r,
    o,
    l,
    i,
    n,
    u,
    s,
    c,
    a,
    v
  ]);
}
function fh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function dh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? fh(Object(r), !0).forEach(function(n) {
      mC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : fh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function mC(e, t, r) {
  return (t = yC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function yC(e) {
  var t = gC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function gC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function bC(e) {
  return e.dataKey;
}
function wC(e, t) {
  return /* @__PURE__ */ y.isValidElement(e) ? /* @__PURE__ */ y.cloneElement(e, t) : typeof e == "function" ? /* @__PURE__ */ y.createElement(e, t) : /* @__PURE__ */ y.createElement(JO, t);
}
var vh = [], xC = {
  allowEscapeViewBox: {
    x: !1,
    y: !1
  },
  animationDuration: 400,
  animationEasing: "ease",
  axisId: 0,
  contentStyle: {},
  cursor: !0,
  filterNull: !0,
  includeHidden: !1,
  isAnimationActive: "auto",
  itemSorter: "name",
  itemStyle: {},
  labelStyle: {},
  offset: 10,
  reverseDirection: {
    x: !1,
    y: !1
  },
  separator: " : ",
  trigger: "hover",
  useTranslate3d: !1,
  wrapperStyle: {}
};
function BF(e) {
  var t, r, n = ge(e, xC), { active: i, allowEscapeViewBox: a, animationDuration: o, animationEasing: l, content: u, filterNull: s, isAnimationActive: c, offset: f, payloadUniqBy: d, position: v, reverseDirection: h, useTranslate3d: m, wrapperStyle: g, cursor: p, shared: x, trigger: _, defaultIndex: P, portal: A, axisId: O } = n, j = he(), T = typeof P == "number" ? String(P) : P;
  xe(() => {
    j(A2({
      shared: x,
      trigger: _,
      axisId: O,
      active: i,
      defaultIndex: T
    }));
  }, [
    j,
    x,
    _,
    O,
    i,
    T
  ]);
  var M = al(), F = Cy(), D = b2(x), { activeIndex: L, isActive: $ } = (t = G((Y) => kI(Y, D, _, T))) !== null && t !== void 0 ? t : {}, W = G((Y) => EI(Y, D, _, T)), N = G((Y) => J0(Y, D, _, T)), U = G((Y) => SI(Y, D, _, T)), K = W, b = XI(), w = (r = i ?? $) !== null && r !== void 0 ? r : !1, [E, S] = Mm([K, w]), I = D === "axis" ? N : void 0;
  pC(D, _, U, I, L, w);
  var k = A ?? b;
  if (k == null || M == null || D == null) return null;
  var R = K ?? vh;
  w || (R = vh), s && R.length && (R = km(R.filter((Y) => Y.value != null && (Y.hide !== !0 || n.includeHidden)), d, bC));
  var z = R.length > 0, q = dh(dh({}, n), {}, {
    payload: R,
    label: I,
    active: w,
    activeIndex: L,
    coordinate: U,
    accessibilityLayer: F
  }), X = /* @__PURE__ */ y.createElement(cA, {
    allowEscapeViewBox: a,
    animationDuration: o,
    animationEasing: l,
    isAnimationActive: c,
    active: w,
    coordinate: U,
    hasPayload: z,
    offset: f,
    position: v,
    reverseDirection: h,
    useTranslate3d: m,
    viewBox: M,
    wrapperStyle: g,
    lastBoundingBox: E,
    innerRef: S,
    hasPortalFromProps: !!A
  }, wC(u, q));
  return /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ bs(X, k), w && /* @__PURE__ */ y.createElement(GI, {
    cursor: p,
    tooltipEventType: D,
    coordinate: U,
    payload: R,
    index: L
  }));
}
var jl = (e) => null;
jl.displayName = "Cell";
function _C(e, t, r) {
  return (t = PC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function PC(e) {
  var t = OC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function OC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var AC = class {
  constructor(e) {
    _C(this, "cache", /* @__PURE__ */ new Map()), this.maxSize = e;
  }
  get(e) {
    var t = this.cache.get(e);
    return t !== void 0 && (this.cache.delete(e), this.cache.set(e, t)), t;
  }
  set(e, t) {
    if (this.cache.has(e)) this.cache.delete(e);
    else if (this.cache.size >= this.maxSize) {
      var r = this.cache.keys().next().value;
      r != null && this.cache.delete(r);
    }
    this.cache.set(e, t);
  }
  clear() {
    this.cache.clear();
  }
  size() {
    return this.cache.size;
  }
};
function hh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function SC(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? hh(Object(r), !0).forEach(function(n) {
      EC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : hh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function EC(e, t, r) {
  return (t = kC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function kC(e) {
  var t = jC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function jC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var ib = SC({}, {
  cacheSize: 2e3,
  enableCache: !0
}), ph = new AC(ib.cacheSize), IC = {
  position: "absolute",
  top: "-20000px",
  left: 0,
  padding: 0,
  margin: 0,
  border: "none",
  whiteSpace: "pre"
}, mh = "recharts_measurement_span";
function CC(e, t) {
  var r = t.fontSize || "", n = t.fontFamily || "", i = t.fontWeight || "", a = t.fontStyle || "", o = t.letterSpacing || "", l = t.textTransform || "";
  return "".concat(e, "|").concat(r, "|").concat(n, "|").concat(i, "|").concat(a, "|").concat(o, "|").concat(l);
}
var yh = (e, t) => {
  try {
    var r = document.getElementById(mh);
    r || (r = document.createElement("span"), r.setAttribute("id", mh), r.setAttribute("aria-hidden", "true"), document.body.appendChild(r)), Object.assign(r.style, IC, t), r.textContent = "".concat(e);
    var n = r.getBoundingClientRect();
    return {
      width: n.width,
      height: n.height
    };
  } catch {
    return {
      width: 0,
      height: 0
    };
  }
}, yi = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
  if (t == null || Fn.isSsr) return {
    width: 0,
    height: 0
  };
  if (!ib.enableCache) return yh(t, r);
  var n = CC(t, r), i = ph.get(n);
  if (i) return i;
  var a = yh(t, r);
  return ph.set(n, a), a;
}, ab;
function TC(e, t, r) {
  return (t = MC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function MC(e) {
  var t = DC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function DC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var gh = /(-?\d+(?:\.\d+)?[a-zA-Z%]*)([*/])(-?\d+(?:\.\d+)?[a-zA-Z%]*)/, bh = /(-?\d+(?:\.\d+)?[a-zA-Z%]*)([+-])(-?\d+(?:\.\d+)?[a-zA-Z%]*)/, NC = /^(px|cm|vh|vw|em|rem|%|mm|in|pt|pc|ex|ch|vmin|vmax|Q)$/, $C = /(-?\d+(?:\.\d+)?)([a-zA-Z%]+)?/, LC = {
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  pt: 96 / 72,
  pc: 96 / 6,
  in: 96,
  Q: 96 / (2.54 * 40),
  px: 1
}, RC = [
  "cm",
  "mm",
  "pt",
  "pc",
  "in",
  "Q",
  "px"
];
function BC(e) {
  return RC.includes(e);
}
var _n = "NaN";
function zC(e, t) {
  return e * LC[t];
}
var Pn = class At {
  static parse(t) {
    var r, [, n, i] = (r = $C.exec(t)) !== null && r !== void 0 ? r : [];
    return n == null ? At.NaN : new At(parseFloat(n), i ?? "");
  }
  constructor(t, r) {
    this.num = t, this.unit = r, this.num = t, this.unit = r, Ct(t) && (this.unit = ""), r !== "" && !NC.test(r) && (this.num = NaN, this.unit = ""), BC(r) && (this.num = zC(t, r), this.unit = "px");
  }
  add(t) {
    return this.unit !== t.unit ? new At(NaN, "") : new At(this.num + t.num, this.unit);
  }
  subtract(t) {
    return this.unit !== t.unit ? new At(NaN, "") : new At(this.num - t.num, this.unit);
  }
  multiply(t) {
    return this.unit !== "" && t.unit !== "" && this.unit !== t.unit ? new At(NaN, "") : new At(this.num * t.num, this.unit || t.unit);
  }
  divide(t) {
    return this.unit !== "" && t.unit !== "" && this.unit !== t.unit ? new At(NaN, "") : new At(this.num / t.num, this.unit || t.unit);
  }
  toString() {
    return "".concat(this.num).concat(this.unit);
  }
  isNaN() {
    return Ct(this.num);
  }
};
ab = Pn;
TC(Pn, "NaN", new ab(NaN, ""));
function ob(e) {
  if (e == null || e.includes(_n)) return _n;
  for (var t = e; t.includes("*") || t.includes("/"); ) {
    var r, [, n, i, a] = (r = gh.exec(t)) !== null && r !== void 0 ? r : [], o = Pn.parse(n ?? ""), l = Pn.parse(a ?? ""), u = i === "*" ? o.multiply(l) : o.divide(l);
    if (u.isNaN()) return _n;
    t = t.replace(gh, u.toString());
  }
  for (; t.includes("+") || /.-\d+(?:\.\d+)?/.test(t); ) {
    var s, [, c, f, d] = (s = bh.exec(t)) !== null && s !== void 0 ? s : [], v = Pn.parse(c ?? ""), h = Pn.parse(d ?? ""), m = f === "+" ? v.add(h) : v.subtract(h);
    if (m.isNaN()) return _n;
    t = t.replace(bh, m.toString());
  }
  return t;
}
var wh = /\(([^()]*)\)/;
function FC(e) {
  for (var t = e, r; (r = wh.exec(t)) != null; ) {
    var [, n] = r;
    t = t.replace(wh, ob(n));
  }
  return t;
}
function KC(e) {
  var t = e.replace(/\s+/g, "");
  return t = FC(t), t = ob(t), t;
}
function WC(e) {
  try {
    return KC(e);
  } catch {
    return _n;
  }
}
function lu(e) {
  var t = WC(e.slice(5, -1));
  return t === _n ? "" : t;
}
var UC = [
  "x",
  "y",
  "lineHeight",
  "capHeight",
  "fill",
  "scaleToFit",
  "textAnchor",
  "verticalAnchor"
], qC = [
  "dx",
  "dy",
  "angle",
  "className",
  "breakAll"
];
function is() {
  return is = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, is.apply(null, arguments);
}
function xh(e, t) {
  if (e == null) return {};
  var r, n, i = HC(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function HC(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var lb = /[ \f\n\r\t\v\u2028\u2029]+/, ub = (e) => {
  var { children: t, breakAll: r, style: n } = e;
  try {
    var i = [];
    return pe(t) || (r ? i = t.toString().split("") : i = t.toString().split(lb)), {
      wordsWithComputedWidth: i.map((a) => ({
        word: a,
        width: yi(a, n).width
      })),
      spaceWidth: r ? 0 : yi(" ", n).width
    };
  } catch {
    return null;
  }
};
function sb(e) {
  return e === "start" || e === "middle" || e === "end" || e === "inherit";
}
function VC(e) {
  return pe(e) || typeof e == "string" || typeof e == "number" || typeof e == "boolean";
}
var cb = (e, t, r, n) => e.reduce((i, a) => {
  var { word: o, width: l } = a, u = i[i.length - 1];
  if (u && l != null && (t == null || n || u.width + l + r < Number(t)))
    u.words.push(o), u.width += l + r;
  else {
    var s = {
      words: [o],
      width: l
    };
    i.push(s);
  }
  return i;
}, []), fb = (e) => e.reduce((t, r) => t.width > r.width ? t : r), YC = "…", _h = (e, t, r, n, i, a, o, l) => {
  var u = ub({
    breakAll: r,
    style: n,
    children: e.slice(0, t) + YC
  });
  if (!u) return [!1, []];
  var s = cb(u.wordsWithComputedWidth, a, o, l);
  return [s.length > i || fb(s).width > Number(a), s];
}, GC = (e, t, r, n, i) => {
  var { maxLines: a, children: o, style: l, breakAll: u } = e, s = Z(a), c = String(o), f = cb(t, n, r, i);
  if (!s || i || !(f.length > a || fb(f).width > Number(n))) return f;
  for (var d = 0, v = c.length - 1, h = 0, m; d <= v && h <= c.length - 1; ) {
    var g = Math.floor((d + v) / 2), [p, x] = _h(c, g - 1, u, l, a, n, r, i), [_] = _h(c, g, u, l, a, n, r, i);
    if (!p && !_ && (d = g + 1), p && _ && (v = g - 1), !p && _) {
      m = x;
      break;
    }
    h++;
  }
  return m || f;
}, Ph = (e) => [{
  words: pe(e) ? [] : e.toString().split(lb),
  width: void 0
}], XC = (e) => {
  var { width: t, scaleToFit: r, children: n, style: i, breakAll: a, maxLines: o } = e;
  if ((t || r) && !Fn.isSsr) {
    var l, u, s = ub({
      breakAll: a,
      children: n,
      style: i
    });
    if (s) {
      var { wordsWithComputedWidth: c, spaceWidth: f } = s;
      l = c, u = f;
    } else return Ph(n);
    return GC({
      breakAll: a,
      children: n,
      maxLines: o,
      style: i
    }, l, u, t, !!r);
  }
  return Ph(n);
}, db = "#808080", ZC = {
  angle: 0,
  breakAll: !1,
  capHeight: "0.71em",
  fill: db,
  lineHeight: "1em",
  scaleToFit: !1,
  textAnchor: "start",
  verticalAnchor: "end",
  x: 0,
  y: 0
}, Zn = /* @__PURE__ */ je((e, t) => {
  var r = ge(e, ZC), { x: n, y: i, lineHeight: a, capHeight: o, fill: l, scaleToFit: u, textAnchor: s, verticalAnchor: c } = r, f = xh(r, UC), d = Ze(() => XC({
    breakAll: f.breakAll,
    children: f.children,
    maxLines: f.maxLines,
    scaleToFit: u,
    style: f.style,
    width: f.width
  }), [
    f.breakAll,
    f.children,
    f.maxLines,
    u,
    f.style,
    f.width
  ]), { dx: v, dy: h, angle: m, className: g, breakAll: p } = f, x = xh(f, qC);
  if (!Ut(n) || !Ut(i) || d.length === 0) return null;
  var _ = Number(n) + (Z(v) ? v : 0), P = Number(i) + (Z(h) ? h : 0);
  if (!ae(_) || !ae(P)) return null;
  var A;
  switch (c) {
    case "start":
      A = lu("calc(".concat(o, ")"));
      break;
    case "middle":
      A = lu("calc(".concat((d.length - 1) / 2, " * -").concat(a, " + (").concat(o, " / 2))"));
      break;
    default:
      A = lu("calc(".concat(d.length - 1, " * -").concat(a, ")"));
      break;
  }
  var O = [], j = d[0];
  if (u && j != null) {
    var T = j.width, { width: M } = f;
    O.push("scale(".concat(Z(M) && Z(T) ? M / T : 1, ")"));
  }
  return m && O.push("rotate(".concat(m, ", ").concat(_, ", ").concat(P, ")")), O.length && (x.transform = O.join(" ")), /* @__PURE__ */ y.createElement("text", is({}, Ee(x), {
    ref: t,
    x: _,
    y: P,
    className: ie("recharts-text", g),
    textAnchor: s,
    fill: l.includes("url") ? db : l
  }), d.map((F, D) => {
    var L = F.words.join(p ? "" : " ");
    return /* @__PURE__ */ y.createElement("tspan", {
      x: _,
      dy: D === 0 ? A : a,
      key: "".concat(L, "-").concat(D)
    }, L);
  }));
});
Zn.displayName = "Text";
function Oh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Rt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Oh(Object(r), !0).forEach(function(n) {
      QC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Oh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function QC(e, t, r) {
  return (t = JC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function JC(e) {
  var t = eT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function eT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var tT = (e) => {
  var { viewBox: t, position: r, offset: n = 0, parentViewBox: i, clamp: a } = e, { x: o, y: l, height: u, upperWidth: s, lowerWidth: c } = Us(t), f = o, d = o + (s - c) / 2, v = (f + d) / 2, h = (s + c) / 2, m = f + s / 2, g = u >= 0 ? 1 : -1, p = g * n, x = g > 0 ? "end" : "start", _ = g > 0 ? "start" : "end", P = s >= 0 ? 1 : -1, A = P * n, O = P > 0 ? "end" : "start", j = P > 0 ? "start" : "end", T = i;
  if (r === "top") {
    var M = {
      x: f + s / 2,
      y: l - p,
      horizontalAnchor: "middle",
      verticalAnchor: x
    };
    return a && T && (M.height = Math.max(l - T.y, 0), M.width = s), M;
  }
  if (r === "bottom") {
    var F = {
      x: d + c / 2,
      y: l + u + p,
      horizontalAnchor: "middle",
      verticalAnchor: _
    };
    return a && T && (F.height = Math.max(T.y + T.height - (l + u), 0), F.width = c), F;
  }
  if (r === "left") {
    var D = {
      x: v - A,
      y: l + u / 2,
      horizontalAnchor: O,
      verticalAnchor: "middle"
    };
    return a && T && (D.width = Math.max(D.x - T.x, 0), D.height = u), D;
  }
  if (r === "right") {
    var L = {
      x: v + h + A,
      y: l + u / 2,
      horizontalAnchor: j,
      verticalAnchor: "middle"
    };
    return a && T && (L.width = Math.max(T.x + T.width - L.x, 0), L.height = u), L;
  }
  var $ = a && T ? {
    width: h,
    height: u
  } : {};
  return r === "insideLeft" ? Rt({
    x: v + A,
    y: l + u / 2,
    horizontalAnchor: j,
    verticalAnchor: "middle"
  }, $) : r === "insideRight" ? Rt({
    x: v + h - A,
    y: l + u / 2,
    horizontalAnchor: O,
    verticalAnchor: "middle"
  }, $) : r === "insideTop" ? Rt({
    x: f + s / 2,
    y: l + p,
    horizontalAnchor: "middle",
    verticalAnchor: _
  }, $) : r === "insideBottom" ? Rt({
    x: d + c / 2,
    y: l + u - p,
    horizontalAnchor: "middle",
    verticalAnchor: x
  }, $) : r === "insideTopLeft" ? Rt({
    x: f + A,
    y: l + p,
    horizontalAnchor: j,
    verticalAnchor: _
  }, $) : r === "insideTopRight" ? Rt({
    x: f + s - A,
    y: l + p,
    horizontalAnchor: O,
    verticalAnchor: _
  }, $) : r === "insideBottomLeft" ? Rt({
    x: d + A,
    y: l + u - p,
    horizontalAnchor: j,
    verticalAnchor: x
  }, $) : r === "insideBottomRight" ? Rt({
    x: d + c - A,
    y: l + u - p,
    horizontalAnchor: O,
    verticalAnchor: x
  }, $) : r && typeof r == "object" && (Z(r.x) || Xr(r.x)) && (Z(r.y) || Xr(r.y)) ? Rt({
    x: o + Xe(r.x, h),
    y: l + Xe(r.y, u),
    horizontalAnchor: "end",
    verticalAnchor: "end"
  }, $) : Rt({
    x: m,
    y: l + u / 2,
    horizontalAnchor: "middle",
    verticalAnchor: "middle"
  }, $);
}, rT = ["labelRef"], nT = ["content"];
function Ah(e, t) {
  if (e == null) return {};
  var r, n, i = iT(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function iT(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Sh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function pi(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Sh(Object(r), !0).forEach(function(n) {
      aT(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Sh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function aT(e, t, r) {
  return (t = oT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function oT(e) {
  var t = lT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function lT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function rr() {
  return rr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, rr.apply(null, arguments);
}
var vb = /* @__PURE__ */ at(null), uT = (e) => {
  var { x: t, y: r, upperWidth: n, lowerWidth: i, width: a, height: o, children: l } = e, u = Ze(() => ({
    x: t,
    y: r,
    upperWidth: n,
    lowerWidth: i,
    width: a,
    height: o
  }), [
    t,
    r,
    n,
    i,
    a,
    o
  ]);
  return /* @__PURE__ */ y.createElement(vb.Provider, { value: u }, l);
}, hb = () => {
  var e = dt(vb), t = al();
  return e || (t ? Us(t) : void 0);
}, pb = /* @__PURE__ */ at(null), sT = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, startAngle: a, endAngle: o, clockWise: l, children: u } = e, s = Ze(() => ({
    cx: t,
    cy: r,
    innerRadius: n,
    outerRadius: i,
    startAngle: a,
    endAngle: o,
    clockWise: l
  }), [
    t,
    r,
    n,
    i,
    a,
    o,
    l
  ]);
  return /* @__PURE__ */ y.createElement(pb.Provider, { value: s }, u);
}, mb = () => {
  var e = dt(pb), t = G(qn);
  return e || t;
}, cT = (e) => {
  var { value: t, formatter: r } = e, n = pe(e.children) ? t : e.children;
  return typeof r == "function" ? r(n) : n;
}, Zc = (e) => e != null && typeof e == "function", fT = (e, t) => ze(t - e) * Math.min(Math.abs(t - e), 360), dT = (e, t, r, n, i) => {
  var { offset: a, className: o } = e, { cx: l, cy: u, innerRadius: s, outerRadius: c, startAngle: f, endAngle: d, clockWise: v } = i, h = (s + c) / 2, m = fT(f, d), g = m >= 0 ? 1 : -1, p, x;
  switch (t) {
    case "insideStart":
      p = f + g * a, x = v;
      break;
    case "insideEnd":
      p = d - g * a, x = !v;
      break;
    case "end":
      p = d + g * a, x = v;
      break;
    default:
      throw new Error("Unsupported position ".concat(t));
  }
  x = m <= 0 ? x : !x;
  var _ = de(l, u, h, p), P = de(l, u, h, p + (x ? 1 : -1) * 359), A = "M".concat(_.x, ",").concat(_.y, `
    A`).concat(h, ",").concat(h, ",0,1,").concat(x ? 0 : 1, `,
    `).concat(P.x, ",").concat(P.y), O = pe(e.id) ? bi("recharts-radial-line-") : e.id;
  return /* @__PURE__ */ y.createElement("text", rr({}, n, {
    dominantBaseline: "central",
    className: ie("recharts-radial-bar-label", o)
  }), /* @__PURE__ */ y.createElement("defs", null, /* @__PURE__ */ y.createElement("path", {
    id: O,
    d: A
  })), /* @__PURE__ */ y.createElement("textPath", { xlinkHref: "#".concat(O) }, r));
}, vT = (e, t, r) => {
  var { cx: n, cy: i, innerRadius: a, outerRadius: o, startAngle: l, endAngle: u } = e, s = (l + u) / 2;
  if (r === "outside") {
    var { x: c, y: f } = de(n, i, o + t, s);
    return {
      x: c,
      y: f,
      textAnchor: c >= n ? "start" : "end",
      verticalAnchor: "middle"
    };
  }
  if (r === "center") return {
    x: n,
    y: i,
    textAnchor: "middle",
    verticalAnchor: "middle"
  };
  if (r === "centerTop") return {
    x: n,
    y: i,
    textAnchor: "middle",
    verticalAnchor: "start"
  };
  if (r === "centerBottom") return {
    x: n,
    y: i,
    textAnchor: "middle",
    verticalAnchor: "end"
  };
  var { x: d, y: v } = de(n, i, (a + o) / 2, s);
  return {
    x: d,
    y: v,
    textAnchor: "middle",
    verticalAnchor: "middle"
  };
}, Ta = (e) => e != null && "cx" in e && Z(e.cx), hT = {
  angle: 0,
  offset: 5,
  zIndex: we.label,
  position: "middle",
  textBreakAll: !1
};
function pT(e) {
  if (!Ta(e)) return e;
  var { cx: t, cy: r, outerRadius: n } = e, i = n * 2;
  return {
    x: t - n,
    y: r - n,
    width: i,
    upperWidth: i,
    lowerWidth: i,
    height: i
  };
}
function wr(e) {
  var t = ge(e, hT), { viewBox: r, parentViewBox: n, position: i, value: a, children: o, content: l, className: u = "", textBreakAll: s, labelRef: c } = t, f = mb(), d = hb(), v = i === "center" ? d : f ?? d, h, m, g;
  r == null ? h = v : Ta(r) ? h = r : h = Us(r);
  var p = pT(h);
  if (!h || pe(a) && pe(o) && !/* @__PURE__ */ lt(l) && typeof l != "function") return null;
  var x = pi(pi({}, t), {}, { viewBox: h });
  if (/* @__PURE__ */ lt(l)) {
    var { labelRef: _ } = x;
    return /* @__PURE__ */ zn(l, Ah(x, rT));
  }
  if (typeof l == "function") {
    var { content: P } = x;
    if (m = /* @__PURE__ */ Up(l, Ah(x, nT)), /* @__PURE__ */ lt(m)) return m;
  } else m = cT(t);
  var A = Ee(t);
  if (Ta(h)) {
    if (i === "insideStart" || i === "insideEnd" || i === "end") return dT(t, i, m, A, h);
    g = vT(h, t.offset, t.position);
  } else {
    if (!p) return null;
    var O = tT({
      viewBox: p,
      position: i,
      offset: t.offset,
      parentViewBox: Ta(n) ? void 0 : n,
      clamp: !0
    });
    g = pi(pi({
      x: O.x,
      y: O.y,
      textAnchor: O.horizontalAnchor,
      verticalAnchor: O.verticalAnchor
    }, O.width !== void 0 ? { width: O.width } : {}), O.height !== void 0 ? { height: O.height } : {});
  }
  return /* @__PURE__ */ y.createElement(Re, { zIndex: t.zIndex }, /* @__PURE__ */ y.createElement(Zn, rr({
    ref: c,
    className: ie("recharts-label", u)
  }, A, g, {
    textAnchor: sb(A.textAnchor) ? A.textAnchor : g.textAnchor,
    breakAll: s
  }), m));
}
wr.displayName = "Label";
var yb = (e, t, r) => {
  if (!e) return null;
  var n = {
    viewBox: t,
    labelRef: r
  };
  return e === !0 ? /* @__PURE__ */ y.createElement(wr, rr({ key: "label-implicit" }, n)) : Ut(e) ? /* @__PURE__ */ y.createElement(wr, rr({
    key: "label-implicit",
    value: e
  }, n)) : /* @__PURE__ */ lt(e) ? e.type === wr ? /* @__PURE__ */ zn(e, pi({ key: "label-implicit" }, n)) : /* @__PURE__ */ y.createElement(wr, rr({
    key: "label-implicit",
    content: e
  }, n)) : Zc(e) ? /* @__PURE__ */ y.createElement(wr, rr({
    key: "label-implicit",
    content: e
  }, n)) : e && typeof e == "object" ? /* @__PURE__ */ y.createElement(wr, rr({}, e, { key: "label-implicit" }, n)) : null;
};
function mT(e) {
  var { label: t, labelRef: r } = e;
  return yb(t, hb(), r) || null;
}
function yT(e) {
  var { label: t } = e;
  return yb(t, mb()) || null;
}
var gT = ["valueAccessor"], bT = [
  "dataKey",
  "clockWise",
  "id",
  "textBreakAll",
  "zIndex"
];
function Oo() {
  return Oo = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Oo.apply(null, arguments);
}
function Eh(e, t) {
  if (e == null) return {};
  var r, n, i = wT(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function wT(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var xT = (e) => {
  var t = Array.isArray(e.value) ? e.value[e.value.length - 1] : e.value;
  if (VC(t)) return t;
}, gb = /* @__PURE__ */ at(void 0), Il = gb.Provider, bb = /* @__PURE__ */ at(void 0), _T = bb.Provider;
function PT() {
  return dt(gb);
}
function OT() {
  return dt(bb);
}
function Ma(e) {
  var { valueAccessor: t = xT } = e, r = Eh(e, gT), { dataKey: n, clockWise: i, id: a, textBreakAll: o, zIndex: l } = r, u = Eh(r, bT), s = PT(), c = OT(), f = s || c;
  return !f || !f.length ? null : /* @__PURE__ */ y.createElement(Re, { zIndex: l ?? we.label }, /* @__PURE__ */ y.createElement(ve, { className: "recharts-label-list" }, f.map((d, v) => {
    var h, m = pe(n) ? t(d, v) : se(d.payload, n), g = pe(a) ? {} : { id: "".concat(a, "-").concat(v) };
    return /* @__PURE__ */ y.createElement(wr, Oo({ key: "label-".concat(v) }, Ee(d), u, g, {
      fill: (h = r.fill) !== null && h !== void 0 ? h : d.fill,
      parentViewBox: d.parentViewBox,
      value: m,
      textBreakAll: o,
      viewBox: d.viewBox,
      index: v,
      zIndex: 0
    }));
  })));
}
Ma.displayName = "LabelList";
function ra(e) {
  var { label: t } = e;
  return t ? t === !0 ? /* @__PURE__ */ y.createElement(Ma, { key: "labelList-implicit" }) : /* @__PURE__ */ y.isValidElement(t) || Zc(t) ? /* @__PURE__ */ y.createElement(Ma, {
    key: "labelList-implicit",
    content: t
  }) : typeof t == "object" ? /* @__PURE__ */ y.createElement(Ma, Oo({ key: "labelList-implicit" }, t, { type: String(t.type) })) : null : null;
}
var AT = [
  "points",
  "className",
  "baseLinePoints",
  "connectNulls"
], kh;
function On() {
  return On = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, On.apply(null, arguments);
}
function ST(e, t) {
  if (e == null) return {};
  var r, n, i = ET(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function ET(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function kT(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var jh = (e) => e != null && e.x === +e.x && e.y === +e.y, jT = function() {
  var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], r = [[]];
  t.forEach((o) => {
    var l = r[r.length - 1];
    jh(o) ? l && l.push(o) : l && l.length > 0 && r.push([]);
  });
  var n = t[0], i = r[r.length - 1];
  jh(n) && i && i.push(n);
  var a = r[r.length - 1];
  return a && a.length <= 0 && (r = r.slice(0, -1)), r;
}, gi = (e, t) => {
  var r = jT(e);
  t && (r = [r.reduce((i, a) => [...i, ...a], [])]);
  var n = r.map((i) => i.reduce((a, o, l) => Oe(kh || (kh = kT([
    "",
    "",
    "",
    ",",
    ""
  ])), a, l === 0 ? "M" : "L", o.x, o.y), "")).join("");
  return r.length === 1 ? "".concat(n, "Z") : n;
}, IT = (e, t, r) => {
  var n = gi(e, r);
  return "".concat(n.slice(-1) === "Z" ? n.slice(0, -1) : n, "L").concat(gi(Array.from(t).reverse(), r).slice(1));
}, wb = (e) => {
  var { points: t, className: r, baseLinePoints: n, connectNulls: i } = e, a = ST(e, AT);
  if (!t || !t.length) return null;
  var o = ie("recharts-polygon", r);
  if (n && n.length) {
    var l = a.stroke && a.stroke !== "none", u = IT(t, n, i);
    return /* @__PURE__ */ y.createElement("g", { className: o }, /* @__PURE__ */ y.createElement("path", On({}, Ee(a), {
      fill: u.slice(-1) === "Z" ? a.fill : "none",
      stroke: "none",
      d: u
    })), l ? /* @__PURE__ */ y.createElement("path", On({}, Ee(a), {
      fill: "none",
      d: gi(t, i)
    })) : null, l ? /* @__PURE__ */ y.createElement("path", On({}, Ee(a), {
      fill: "none",
      d: gi(n, i)
    })) : null);
  }
  var s = gi(t, i);
  return /* @__PURE__ */ y.createElement("path", On({}, Ee(a), {
    fill: s.slice(-1) === "Z" ? a.fill : "none",
    className: o,
    d: s
  }));
};
function as() {
  return as = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, as.apply(null, arguments);
}
var Qc = (e) => {
  var { cx: t, cy: r, r: n, className: i } = e, a = ie("recharts-dot", i);
  return Z(t) && Z(r) && Z(n) ? /* @__PURE__ */ y.createElement("circle", as({}, me(e), Ts(e), {
    className: a,
    cx: t,
    cy: r,
    r: n
  })) : null;
}, Jc = (e) => e.graphicalItems.polarItems, CT = C([ye, Ui], Oc), Cl = C([
  Jc,
  Se,
  CT
], Ac), TT = C([Cl], Sc), Tl = C([TT, Kn], Ec), xb = C([
  Tl,
  Se,
  Cl
], a0), zF = C([
  Tl,
  Se,
  Cl
], (e, t, r) => r.length > 0 ? e.flatMap((n) => r.flatMap((i) => {
  var a;
  return {
    value: se(n, (a = t.dataKey) !== null && a !== void 0 ? a : i.dataKey),
    errorDomain: []
  };
})).filter(Boolean) : t?.dataKey != null ? e.map((n) => ({
  value: se(n, t.dataKey),
  errorDomain: []
})) : e.map((n) => ({
  value: n,
  errorDomain: []
}))), Ih = () => {
}, MT = C([
  Se,
  Ic,
  Cc,
  Ih,
  C([
    Tl,
    Se,
    Cl,
    Al,
    ye,
    bS
  ], Tc),
  Ih,
  oe,
  ye
], Mc), _b = C([
  Se,
  oe,
  Tl,
  xb,
  Ki,
  ye,
  MT
], Dc), Pb = C([
  _b,
  fn,
  Zt
], $c), DT = C([
  Se,
  _b,
  Pb,
  ye
], Rc), NT = C([Zt, DT], ig), ef = (e, t, r) => {
  switch (t) {
    case "angleAxis":
      return Un(e, r);
    case "radiusAxis":
      return Wi(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, tf = (e, t, r) => {
  switch (t) {
    case "angleAxis":
      return MS(e, r);
    case "radiusAxis":
      return DS(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, $T = C([
  ef,
  Zt,
  NT,
  tf
], Ol), Qn = C([$T], pl), Ob = C([
  oe,
  xb,
  fn,
  ye
], zc), Jn = C([
  oe,
  ef,
  Zt,
  Qn,
  Pb,
  tf,
  Qi,
  Ob,
  ye
], P0), LT = C([Jn], (e) => {
  if (e) {
    var t = /* @__PURE__ */ new Map();
    return e.forEach((r) => {
      var n = (r.coordinate + 360) % 360;
      t.has(n) || t.set(n, r);
    }), Array.from(t.values());
  }
}), FF = C([
  oe,
  ef,
  Qn,
  tf,
  Qi,
  Ob,
  ye
], A0), RT = (e, t) => Jn(e, "angleAxis", t, !1), BT = C([RT], (e) => {
  if (e)
    return e.map((t) => t.coordinate);
}), zT = (e, t) => Jn(e, "radiusAxis", t, !1), FT = C([zT], (e) => {
  if (e)
    return e.map((t) => t.coordinate);
}), KT = [
  "gridType",
  "radialLines",
  "angleAxisId",
  "radiusAxisId",
  "cx",
  "cy",
  "innerRadius",
  "outerRadius",
  "polarAngles",
  "polarRadius",
  "zIndex"
];
function WT(e, t) {
  if (e == null) return {};
  var r, n, i = UT(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function UT(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function jt() {
  return jt = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, jt.apply(null, arguments);
}
function Ch(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Ml(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ch(Object(r), !0).forEach(function(n) {
      qT(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Ch(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function qT(e, t, r) {
  return (t = HT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function HT(e) {
  var t = VT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function VT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var YT = (e, t, r, n) => {
  var i = "";
  return n.forEach((a, o) => {
    var l = de(t, r, e, a);
    o ? i += "L ".concat(l.x, ",").concat(l.y) : i += "M ".concat(l.x, ",").concat(l.y);
  }), i += "Z", i;
}, GT = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, polarAngles: a, radialLines: o } = e;
  if (!a || !a.length || !o) return null;
  var l = Ml({}, me(e));
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-polar-grid-angle" }, a.map((u) => {
    var s = de(t, r, n, u), c = de(t, r, i, u);
    return /* @__PURE__ */ y.createElement("line", jt({ key: "line-".concat(u) }, l, {
      x1: s.x,
      y1: s.y,
      x2: c.x,
      y2: c.y
    }));
  }));
}, Th = (e) => {
  var { cx: t, cy: r, radius: n } = e, i = Ml({}, me(e));
  return /* @__PURE__ */ y.createElement("circle", jt({}, i, {
    className: ie("recharts-polar-grid-concentric-circle", e.className),
    cx: t,
    cy: r,
    r: n
  }));
}, Mh = (e) => {
  var { radius: t } = e, r = Ml({}, me(e));
  return /* @__PURE__ */ y.createElement("path", jt({}, r, {
    className: ie("recharts-polar-grid-concentric-polygon", e.className),
    d: YT(t, e.cx, e.cy, e.polarAngles)
  }));
}, XT = (e) => {
  var { polarRadius: t, gridType: r } = e;
  if (!t || !t.length) return null;
  var n = Math.max(...t), i = e.fill && e.fill !== "none";
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-polar-grid-concentric" }, i && r === "circle" && /* @__PURE__ */ y.createElement(Th, jt({}, e, { radius: n })), i && r !== "circle" && /* @__PURE__ */ y.createElement(Mh, jt({}, e, { radius: n })), t.map((a, o) => {
    var l = o;
    return r === "circle" ? /* @__PURE__ */ y.createElement(Th, jt({ key: l }, e, {
      fill: "none",
      radius: a
    })) : /* @__PURE__ */ y.createElement(Mh, jt({ key: l }, e, {
      fill: "none",
      radius: a
    }));
  }));
}, ZT = {
  angleAxisId: 0,
  radiusAxisId: 0,
  gridType: "polygon",
  radialLines: !0,
  zIndex: we.grid,
  stroke: "#ccc",
  strokeWidth: 1,
  fill: "none"
}, QT = (e) => {
  var t, r, n, i, a, o, l, u, s = ge(e, ZT), { gridType: c, radialLines: f, angleAxisId: d, radiusAxisId: v, cx: h, cy: m, innerRadius: g, outerRadius: p, polarAngles: x, polarRadius: _, zIndex: P } = s, A = WT(s, KT), O = G(qn), j = G(($) => BT($, d)), T = G(($) => FT($, v)), M = Array.isArray(x) ? x : j, F = Array.isArray(_) ? _ : T;
  if (M == null || F == null) return null;
  var D = Ml({
    cx: (t = (r = O?.cx) !== null && r !== void 0 ? r : h) !== null && t !== void 0 ? t : 0,
    cy: (n = (i = O?.cy) !== null && i !== void 0 ? i : m) !== null && n !== void 0 ? n : 0,
    innerRadius: (a = (o = O?.innerRadius) !== null && o !== void 0 ? o : g) !== null && a !== void 0 ? a : 0,
    outerRadius: (l = (u = O?.outerRadius) !== null && u !== void 0 ? u : p) !== null && l !== void 0 ? l : 0,
    polarAngles: M,
    polarRadius: F,
    zIndex: P
  }, A), { outerRadius: L } = D;
  return L <= 0 ? null : /* @__PURE__ */ y.createElement(Re, { zIndex: D.zIndex }, /* @__PURE__ */ y.createElement("g", { className: "recharts-polar-grid" }, /* @__PURE__ */ y.createElement(XT, jt({
    gridType: c,
    radialLines: f
  }, D, {
    polarAngles: M,
    polarRadius: F
  })), /* @__PURE__ */ y.createElement(GT, jt({
    gridType: c,
    radialLines: f
  }, D, {
    polarAngles: M,
    polarRadius: F
  }))));
};
QT.displayName = "PolarGrid";
var JT = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n) {
    if (r.length === 0) return;
    let i = r[0], a = n(i);
    for (let o = 1; o < r.length; o++) {
      const l = r[o], u = n(l);
      u > a && (a = u, i = l);
    }
    return i;
  }
  e.maxBy = t;
})), eM = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = JT(), r = Uo(), n = Ds();
  function i(a, o) {
    if (a != null)
      return t.maxBy(Array.from(a), n.iteratee(o ?? r.identity));
  }
  e.maxBy = i;
})), tM = /* @__PURE__ */ J(((e, t) => {
  t.exports = eM().maxBy;
})), rM = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n) {
    if (r.length === 0) return;
    let i = r[0], a = n(i);
    for (let o = 1; o < r.length; o++) {
      const l = r[o], u = n(l);
      u < a && (a = u, i = l);
    }
    return i;
  }
  e.minBy = t;
})), nM = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = rM(), r = Uo(), n = Ds();
  function i(a, o) {
    if (a != null)
      return t.minBy(Array.from(a), n.iteratee(o ?? r.identity));
  }
  e.minBy = i;
})), iM = /* @__PURE__ */ J(((e, t) => {
  t.exports = nM().minBy;
})), aM = /* @__PURE__ */ Mt(tM()), oM = /* @__PURE__ */ Mt(iM()), Ab = Qe({
  name: "polarAxis",
  initialState: {
    radiusAxis: {},
    angleAxis: {}
  },
  reducers: {
    addRadiusAxis(e, t) {
      e.radiusAxis[t.payload.id] = t.payload;
    },
    removeRadiusAxis(e, t) {
      delete e.radiusAxis[t.payload.id];
    },
    addAngleAxis(e, t) {
      e.angleAxis[t.payload.id] = t.payload;
    },
    removeAngleAxis(e, t) {
      delete e.angleAxis[t.payload.id];
    }
  }
}), { addRadiusAxis: lM, removeRadiusAxis: uM, addAngleAxis: sM, removeAngleAxis: cM } = Ab.actions, fM = Ab.reducer;
function Dl(e) {
  return e && typeof e == "object" && "className" in e && typeof e.className == "string" ? e.className : "";
}
var dM = ["type"], vM = [
  "cx",
  "cy",
  "angle",
  "axisLine"
], hM = [
  "angle",
  "tickFormatter",
  "stroke",
  "tick"
];
function Ti() {
  return Ti = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ti.apply(null, arguments);
}
function Dh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function It(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Dh(Object(r), !0).forEach(function(n) {
      pM(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Dh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function pM(e, t, r) {
  return (t = mM(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function mM(e) {
  var t = yM(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function yM(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function rf(e, t) {
  if (e == null) return {};
  var r, n, i = gM(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function gM(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var bM = "radiusAxis";
function wM(e) {
  var t = he(), r = by(), n = Ze(() => {
    var { type: i } = e, a = rf(e, dM), o = Wn(r, "radiusAxis", i);
    if (o != null)
      return It(It({}, a), {}, { type: o });
  }, [e, r]);
  return xe(() => n == null ? Dt : (t(lM(n)), () => {
    t(uM(n));
  }), [t, n]), null;
}
var xM = (e, t, r, n) => {
  var { coordinate: i } = e;
  return de(r, n, i, t);
}, _M = (e) => {
  var t;
  switch (e) {
    case "left":
      t = "end";
      break;
    case "right":
      t = "start";
      break;
    default:
      t = "middle";
      break;
  }
  return t;
}, PM = (e, t, r, n) => {
  var i = (0, aM.default)(n, (o) => o.coordinate || 0), a = (0, oM.default)(n, (o) => o.coordinate || 0);
  return {
    cx: t,
    cy: r,
    startAngle: e,
    endAngle: e,
    innerRadius: a?.coordinate || 0,
    outerRadius: i?.coordinate || 0,
    clockWise: !1
  };
}, OM = (e, t) => {
  var { cx: r, cy: n, angle: i, axisLine: a } = e, o = rf(e, vM), l = t.reduce((f, d) => [Math.min(f[0], d.coordinate), Math.max(f[1], d.coordinate)], [1 / 0, -1 / 0]), u = de(r, n, l[0], i), s = de(r, n, l[1], i), c = It(It(It({}, me(o)), {}, { fill: "none" }, me(a)), {}, {
    x1: u.x,
    y1: u.y,
    x2: s.x,
    y2: s.y
  });
  return /* @__PURE__ */ y.createElement("line", Ti({ className: "recharts-polar-radius-axis-line" }, c));
}, AM = (e, t, r) => {
  var n;
  return /* @__PURE__ */ y.isValidElement(e) ? n = /* @__PURE__ */ y.cloneElement(e, t) : typeof e == "function" ? n = e(t) : n = /* @__PURE__ */ y.createElement(Zn, Ti({}, t, { className: "recharts-polar-radius-axis-tick-value" }), r), n;
}, SM = (e, t) => {
  var { angle: r, tickFormatter: n, stroke: i, tick: a } = e, o = rf(e, hM), l = _M(e.orientation), u = me(o), s = lr(a), c = t.map((f, d) => {
    var v = xM(f, e.angle, e.cx, e.cy), h = It(It(It(It({
      textAnchor: l,
      transform: "rotate(".concat(90 - r, ", ").concat(v.x, ", ").concat(v.y, ")")
    }, u), {}, {
      stroke: "none",
      fill: i
    }, s), {}, { index: d }, v), {}, { payload: f });
    return /* @__PURE__ */ y.createElement(ve, Ti({
      className: ie("recharts-polar-radius-axis-tick", Dl(a)),
      key: "tick-".concat(f.coordinate)
    }, nn(e, f, d)), AM(a, h, n ? n(f.value, d) : f.value));
  });
  return /* @__PURE__ */ y.createElement(ve, { className: "recharts-polar-radius-axis-ticks" }, c);
}, EM = (e) => {
  var { radiusAxisId: t } = e, r = G(qn), n = G((u) => Qn(u, "radiusAxis", t)), i = G((u) => Jn(u, "radiusAxis", t, !1));
  if (r == null || !i || !i.length || n == null) return null;
  var a = It(It({}, e), {}, { scale: n }, r), { tick: o, axisLine: l } = a;
  return /* @__PURE__ */ y.createElement(Re, { zIndex: a.zIndex }, /* @__PURE__ */ y.createElement(ve, { className: ie("recharts-polar-radius-axis", bM, a.className) }, l && OM(a, i), o && SM(a, i), /* @__PURE__ */ y.createElement(sT, PM(a.angle, a.cx, a.cy, i), /* @__PURE__ */ y.createElement(yT, { label: a.label }), a.children)));
};
function kM(e) {
  var t, r = ge(e, Ot);
  return /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(wM, {
    domain: r.domain,
    id: r.radiusAxisId,
    scale: r.scale,
    type: r.type,
    dataKey: r.dataKey,
    unit: void 0,
    name: r.name,
    allowDuplicatedCategory: r.allowDuplicatedCategory,
    allowDataOverflow: r.allowDataOverflow,
    reversed: r.reversed,
    includeHidden: r.includeHidden,
    allowDecimals: r.allowDecimals,
    niceTicks: (t = r.niceTicks) !== null && t !== void 0 ? t : "auto",
    ticks: r.ticks,
    tickCount: r.tickCount,
    tick: r.tick
  }), /* @__PURE__ */ y.createElement(EM, r));
}
kM.displayName = "PolarRadiusAxis";
var jM = ["children", "type"], IM = ["ref"];
function tn() {
  return tn = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, tn.apply(null, arguments);
}
function Nh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function yt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Nh(Object(r), !0).forEach(function(n) {
      CM(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Nh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function CM(e, t, r) {
  return (t = TM(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function TM(e) {
  var t = MM(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function MM(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Sb(e, t) {
  if (e == null) return {};
  var r, n, i = DM(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function DM(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var $h = 1e-5, NM = Math.cos(ao(45)), $M = "angleAxis";
function LM(e) {
  var t = he(), r = by(), n = Ze(() => {
    var { children: a, type: o } = e, l = Sb(e, jM), u = Wn(r, "angleAxis", o);
    if (u != null)
      return yt(yt({}, l), {}, { type: u });
  }, [e, r]), i = n === G((a) => Un(a, n?.id));
  return xe(() => n == null ? Dt : (t(sM(n)), () => {
    t(cM(n));
  }), [t, n]), i ? e.children : null;
}
var RM = (e, t) => {
  var { cx: r, cy: n, radius: i, orientation: a, tickSize: o } = t, l = o || 8, u = de(r, n, i, e.coordinate), s = de(r, n, i + (a === "inner" ? -1 : 1) * l, e.coordinate);
  return {
    x1: u.x,
    y1: u.y,
    x2: s.x,
    y2: s.y
  };
}, BM = (e, t) => {
  var r = Math.cos(ao(-e.coordinate));
  return r > $h ? t === "outer" ? "start" : "end" : r < -$h ? t === "outer" ? "end" : "start" : "middle";
}, zM = (e) => {
  var t = Math.cos(ao(-e.coordinate)), r = Math.sin(ao(-e.coordinate));
  return Math.abs(t) <= NM ? r > 0 ? "start" : "end" : "middle";
}, FM = (e) => {
  var { cx: t, cy: r, radius: n, axisLineType: i, axisLine: a, ticks: o } = e;
  if (!a) return null;
  var l = yt(yt({}, me(e)), {}, { fill: "none" }, me(a));
  if (i === "circle") return /* @__PURE__ */ y.createElement(Qc, tn({ className: "recharts-polar-angle-axis-line" }, l, {
    cx: t,
    cy: r,
    r: n
  }));
  var u = o.map((s) => de(t, r, n, s.coordinate));
  return /* @__PURE__ */ y.createElement(wb, tn({ className: "recharts-polar-angle-axis-line" }, l, { points: u }));
}, KM = (e) => {
  var { tick: t, tickProps: r, value: n } = e;
  return t ? /* @__PURE__ */ y.isValidElement(t) ? /* @__PURE__ */ y.cloneElement(t, r) : typeof t == "function" ? t(r) : /* @__PURE__ */ y.createElement(Zn, tn({}, r, { className: "recharts-polar-angle-axis-tick-value" }), n) : null;
}, WM = (e) => {
  var { tick: t, tickLine: r, tickFormatter: n, stroke: i, ticks: a } = e, o = me(e), { ref: l } = o, u = Sb(o, IM), s = lr(t), c = yt(yt({}, u), {}, { fill: "none" }, me(r)), f = a.map((d, v) => {
    var h = RM(d, e), m = BM(d, e.orientation), g = zM(d), p = yt(yt(yt({}, u), {}, {
      textAnchor: m,
      verticalAnchor: g,
      stroke: "none",
      fill: i
    }, s), {}, {
      index: v,
      payload: d,
      x: h.x2,
      y: h.y2
    });
    return /* @__PURE__ */ y.createElement(ve, tn({
      className: ie("recharts-polar-angle-axis-tick", Dl(t)),
      key: "tick-".concat(d.coordinate)
    }, nn(e, d, v)), r && /* @__PURE__ */ y.createElement("line", tn({ className: "recharts-polar-angle-axis-tick-line" }, c, h)), /* @__PURE__ */ y.createElement(KM, {
      tick: t,
      tickProps: p,
      value: n ? n(d.value, v) : d.value
    }));
  });
  return /* @__PURE__ */ y.createElement(ve, { className: "recharts-polar-angle-axis-ticks" }, f);
}, UM = (e) => {
  var { angleAxisId: t } = e, r = G(qn), n = G((l) => Qn(l, "angleAxis", t)), i = Ce(), a = G((l) => LT(l, "angleAxis", t, i));
  if (r == null || !a || !a.length || n == null) return null;
  var o = yt(yt(yt({}, e), {}, { scale: n }, r), {}, {
    radius: r.outerRadius,
    ticks: a
  });
  return /* @__PURE__ */ y.createElement(Re, { zIndex: o.zIndex }, /* @__PURE__ */ y.createElement(ve, { className: ie("recharts-polar-angle-axis", $M, o.className) }, /* @__PURE__ */ y.createElement(FM, o), /* @__PURE__ */ y.createElement(WM, o)));
};
function qM(e) {
  var t, r = ge(e, br);
  return /* @__PURE__ */ y.createElement(LM, {
    id: r.angleAxisId,
    scale: r.scale,
    type: r.type,
    dataKey: r.dataKey,
    unit: void 0,
    name: r.name,
    allowDuplicatedCategory: !1,
    allowDataOverflow: !1,
    reversed: r.reversed,
    includeHidden: !1,
    allowDecimals: r.allowDecimals,
    tickCount: r.tickCount,
    niceTicks: (t = r.niceTicks) !== null && t !== void 0 ? t : "auto",
    ticks: r.ticks,
    tick: r.tick,
    domain: r.domain
  }, /* @__PURE__ */ y.createElement(UM, r));
}
qM.displayName = "PolarAngleAxis";
function Lh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Rh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Lh(Object(r), !0).forEach(function(n) {
      HM(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Lh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function HM(e, t, r) {
  return (t = VM(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function VM(e) {
  var t = YM(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function YM(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var GM = (e, t) => t, nf = C([Jc, GM], (e, t) => e.filter((r) => r.type === "pie").find((r) => r.id === t)), XM = [], af = (e, t, r) => r?.length === 0 ? XM : r, Eb = C([
  Kn,
  nf,
  af
], (e, t, r) => {
  var { chartData: n } = e;
  if (t != null) {
    var i;
    if (t?.data != null && t.data.length > 0 ? i = t.data : i = n, (!i || !i.length) && r != null && (i = r.map((a) => Rh(Rh({}, t.presentationProps), a.props))), i != null)
      return i;
  }
}), ZM = C([
  Eb,
  nf,
  af
], (e, t, r) => {
  if (!(e == null || t == null))
    return e.map((n, i) => {
      var a, o = se(n, t.nameKey, t.name), l;
      return r != null && (a = r[i]) !== null && a !== void 0 && (a = a.props) !== null && a !== void 0 && a.fill ? l = r[i].props.fill : typeof n == "object" && n != null && "fill" in n ? l = n.fill : l = t.fill, {
        value: Xt(o, t.dataKey),
        color: l,
        payload: n,
        type: t.legendType
      };
    });
}), QM = C([
  Eb,
  nf,
  af,
  Ne
], (e, t, r, n) => {
  if (!(t == null || e == null))
    return QD({
      offset: n,
      pieSettings: t,
      displayedData: e,
      cells: r
    });
}), JM = /* @__PURE__ */ J(((e) => {
  var t = /* @__PURE__ */ Symbol.for("react.element"), r = /* @__PURE__ */ Symbol.for("react.portal"), n = /* @__PURE__ */ Symbol.for("react.fragment"), i = /* @__PURE__ */ Symbol.for("react.strict_mode"), a = /* @__PURE__ */ Symbol.for("react.profiler"), o = /* @__PURE__ */ Symbol.for("react.provider"), l = /* @__PURE__ */ Symbol.for("react.context"), u = /* @__PURE__ */ Symbol.for("react.server_context"), s = /* @__PURE__ */ Symbol.for("react.forward_ref"), c = /* @__PURE__ */ Symbol.for("react.suspense"), f = /* @__PURE__ */ Symbol.for("react.suspense_list"), d = /* @__PURE__ */ Symbol.for("react.memo"), v = /* @__PURE__ */ Symbol.for("react.lazy"), h = /* @__PURE__ */ Symbol.for("react.offscreen"), m = /* @__PURE__ */ Symbol.for("react.module.reference");
  function g(p) {
    if (typeof p == "object" && p !== null) {
      var x = p.$$typeof;
      switch (x) {
        case t:
          switch (p = p.type, p) {
            case n:
            case a:
            case i:
            case c:
            case f:
              return p;
            default:
              switch (p = p && p.$$typeof, p) {
                case u:
                case l:
                case s:
                case v:
                case d:
                case o:
                  return p;
                default:
                  return x;
              }
          }
        case r:
          return x;
      }
    }
  }
  e.isFragment = function(p) {
    return g(p) === n;
  };
})), eD = /* @__PURE__ */ J(((e, t) => {
  t.exports = JM();
})), tD = eD(), Bh = (e) => typeof e == "string" ? e : e ? e.displayName || e.name || "Component" : "", zh = null, uu = null, kb = (e) => {
  if (e === zh && Array.isArray(uu)) return uu;
  var t = [];
  return H1.forEach(e, (r) => {
    pe(r) || ((0, tD.isFragment)(r) ? t = t.concat(kb(r.props.children)) : t.push(r));
  }), uu = t, zh = e, t;
};
function of(e, t) {
  var r = [], n = [];
  return Array.isArray(t) ? n = t.map((i) => Bh(i)) : n = [Bh(t)], kb(e).forEach((i) => {
    var a = (0, Gr.default)(i, "type.displayName") || (0, Gr.default)(i, "type.name");
    a && n.indexOf(a) !== -1 && r.push(i);
  }), r;
}
var lf = (e) => e && typeof e == "object" && "clipDot" in e ? !!e.clipDot : !0, rD = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    if (typeof r != "object" || r == null) return !1;
    if (Object.getPrototypeOf(r) === null) return !0;
    if (Object.prototype.toString.call(r) !== "[object Object]") {
      const i = r[Symbol.toStringTag];
      return i == null || !Object.getOwnPropertyDescriptor(r, Symbol.toStringTag)?.writable ? !1 : r.toString() === `[object ${i}]`;
    }
    let n = r;
    for (; Object.getPrototypeOf(n) !== null; ) n = Object.getPrototypeOf(n);
    return Object.getPrototypeOf(r) === n;
  }
  e.isPlainObject = t;
})), nD = /* @__PURE__ */ J(((e, t) => {
  t.exports = rD().isPlainObject;
})), Fh, Kh, Wh, Uh, qh;
function Hh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Vh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Hh(Object(r), !0).forEach(function(n) {
      iD(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Hh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function iD(e, t, r) {
  return (t = aD(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function aD(e) {
  var t = oD(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function oD(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Ao() {
  return Ao = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ao.apply(null, arguments);
}
function ui(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var Yh = (e, t, r, n, i) => {
  var a = r - n, o = Oe(Fh || (Fh = ui([
    "M ",
    ",",
    ""
  ])), e, t);
  return o += Oe(Kh || (Kh = ui([
    "L ",
    ",",
    ""
  ])), e + r, t), o += Oe(Wh || (Wh = ui([
    "L ",
    ",",
    ""
  ])), e + r - a / 2, t + i), o += Oe(Uh || (Uh = ui([
    "L ",
    ",",
    ""
  ])), e + r - a / 2 - n, t + i), o += Oe(qh || (qh = ui([
    "L ",
    ",",
    " Z"
  ])), e, t), o;
}, lD = {
  x: 0,
  y: 0,
  upperWidth: 0,
  lowerWidth: 0,
  height: 0,
  isUpdateAnimationActive: !1,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease"
}, uD = (e) => {
  var t = ge(e, lD), { x: r, y: n, upperWidth: i, lowerWidth: a, height: o, className: l } = t, { animationEasing: u, animationDuration: s, animationBegin: c, isUpdateAnimationActive: f } = t, d = re(null), [v, h] = ke(-1), m = re(i), g = re(a), p = re(o), x = re(r), _ = re(n), P = ln(e, "trapezoid-");
  if (xe(() => {
    if (d.current && d.current.getTotalLength) try {
      var W = d.current.getTotalLength();
      W && h(W);
    } catch {
    }
  }, []), r !== +r || n !== +n || i !== +i || a !== +a || o !== +o || i === 0 && a === 0 || o === 0) return null;
  var A = ie("recharts-trapezoid", l);
  if (!f) return /* @__PURE__ */ y.createElement("g", null, /* @__PURE__ */ y.createElement("path", Ao({}, Ee(t), {
    className: A,
    d: Yh(r, n, i, a, o)
  })));
  var O = m.current, j = g.current, T = p.current, M = x.current, F = _.current, D = "0px ".concat(v === -1 ? 1 : v, "px"), L = "".concat(v, "px ").concat(v, "px"), $ = Ty(["strokeDasharray"], s, u);
  return /* @__PURE__ */ y.createElement(on, {
    animationId: P,
    key: P,
    canBegin: v > 0,
    duration: s,
    easing: u,
    isActive: f,
    begin: c
  }, (W) => {
    var N = ue(O, i, W), U = ue(j, a, W), K = ue(T, o, W), b = ue(M, r, W), w = ue(F, n, W);
    d.current && (m.current = N, g.current = U, p.current = K, x.current = b, _.current = w);
    var E = W > 0 ? {
      transition: $,
      strokeDasharray: L
    } : { strokeDasharray: D };
    return /* @__PURE__ */ y.createElement("path", Ao({}, Ee(t), {
      className: A,
      d: Yh(b, w, N, U, K),
      ref: d,
      style: Vh(Vh({}, E), t.style)
    }));
  });
}, sD = /* @__PURE__ */ Mt(nD()), cD = [
  "option",
  "shapeType",
  "activeClassName",
  "inActiveClassName"
];
function fD(e, t) {
  if (e == null) return {};
  var r, n, i = dD(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function dD(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Gh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function So(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Gh(Object(r), !0).forEach(function(n) {
      vD(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Gh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function vD(e, t, r) {
  return (t = hD(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function hD(e) {
  var t = pD(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function pD(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function mD(e, t) {
  return So(So({}, t), e);
}
function yD(e, t) {
  return e === "symbols";
}
function Xh(e) {
  var { shapeType: t, elementProps: r } = e;
  switch (t) {
    case "rectangle":
      return /* @__PURE__ */ y.createElement($y, r);
    case "trapezoid":
      return /* @__PURE__ */ y.createElement(uD, r);
    case "sector":
      return /* @__PURE__ */ y.createElement(zy, r);
    case "symbols":
      if (yD(t, r)) return /* @__PURE__ */ y.createElement(Cs, r);
      break;
    case "curve":
      return /* @__PURE__ */ y.createElement(En, r);
    default:
      return null;
  }
}
function gD(e) {
  return /* @__PURE__ */ lt(e) ? e.props : e;
}
function uf(e) {
  var { option: t, shapeType: r, activeClassName: n = "recharts-active-shape", inActiveClassName: i = "recharts-shape" } = e, a = fD(e, cD), o;
  if (/* @__PURE__ */ lt(t)) o = /* @__PURE__ */ zn(t, So(So({}, a), gD(t)));
  else if (typeof t == "function") o = t(a, a.index);
  else if ((0, sD.default)(t) && typeof t != "boolean") {
    var l = mD(t, a);
    o = /* @__PURE__ */ y.createElement(Xh, {
      shapeType: r,
      elementProps: l
    });
  } else {
    var u = a;
    o = /* @__PURE__ */ y.createElement(Xh, {
      shapeType: r,
      elementProps: u
    });
  }
  return a.isActive ? /* @__PURE__ */ y.createElement(ve, { className: n }, o) : /* @__PURE__ */ y.createElement(ve, { className: i }, o);
}
var sf = (e, t, r) => {
  var n = he();
  return (i, a) => (o) => {
    e?.(i, a, o), n(C0({
      activeIndex: String(a),
      activeDataKey: t,
      activeCoordinate: i.tooltipPosition,
      activeGraphicalItemId: r
    }));
  };
}, cf = (e) => {
  var t = he();
  return (r, n) => (i) => {
    e?.(r, n, i), t(S2());
  };
}, ff = (e, t, r) => {
  var n = he();
  return (i, a) => (o) => {
    e?.(i, a, o), n(E2({
      activeIndex: String(a),
      activeDataKey: t,
      activeCoordinate: i.tooltipPosition,
      activeGraphicalItemId: r
    }));
  };
};
function na(e) {
  var { tooltipEntrySettings: t } = e, r = he(), n = Ce(), i = re(null);
  return Ke(() => {
    n || (i.current === null ? r(_2(t)) : i.current !== t && r(P2({
      prev: i.current,
      next: t
    })), i.current = t);
  }, [
    t,
    r,
    n
  ]), Ke(() => () => {
    i.current && (r(O2(i.current)), i.current = null);
  }, [r]), null;
}
function df(e) {
  var { legendPayload: t } = e, r = he(), n = Ce(), i = re(null);
  return Ke(() => {
    n || (i.current === null ? r(Ey(t)) : i.current !== t && r(ky({
      prev: i.current,
      next: t
    })), i.current = t);
  }, [
    r,
    n,
    t
  ]), Ke(() => () => {
    i.current && (r(jy(i.current)), i.current = null);
  }, [r]), null;
}
function jb(e) {
  var { legendPayload: t } = e, r = he(), n = G(oe), i = re(null);
  return Ke(() => {
    n !== "centric" && n !== "radial" || (i.current === null ? r(Ey(t)) : i.current !== t && r(ky({
      prev: i.current,
      next: t
    })), i.current = t);
  }, [
    r,
    n,
    t
  ]), Ke(() => () => {
    i.current && (r(jy(i.current)), i.current = null);
  }, [r]), null;
}
var su, bD = () => {
  var [e] = y.useState(() => bi("uid-"));
  return e;
}, wD = (su = y.useId) !== null && su !== void 0 ? su : bD;
function xD(e, t) {
  var r = wD();
  return t || (e ? "".concat(e, "-").concat(r) : r);
}
var _D = /* @__PURE__ */ at(void 0), ia = (e) => {
  var { id: t, type: r, children: n } = e, i = xD("recharts-".concat(r), t);
  return /* @__PURE__ */ y.createElement(_D.Provider, { value: i }, n(i));
}, Ib = Qe({
  name: "graphicalItems",
  initialState: {
    cartesianItems: [],
    polarItems: []
  },
  reducers: {
    addCartesianGraphicalItem: {
      reducer(e, t) {
        e.cartesianItems.push(t.payload);
      },
      prepare: be()
    },
    replaceCartesianGraphicalItem: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = gt(e).cartesianItems.indexOf(r);
        i > -1 && (e.cartesianItems[i] = n);
      },
      prepare: be()
    },
    removeCartesianGraphicalItem: {
      reducer(e, t) {
        var r = gt(e).cartesianItems.indexOf(t.payload);
        r > -1 && e.cartesianItems.splice(r, 1);
      },
      prepare: be()
    },
    addPolarGraphicalItem: {
      reducer(e, t) {
        e.polarItems.push(t.payload);
      },
      prepare: be()
    },
    removePolarGraphicalItem: {
      reducer(e, t) {
        var r = gt(e).polarItems.indexOf(t.payload);
        r > -1 && e.polarItems.splice(r, 1);
      },
      prepare: be()
    },
    replacePolarGraphicalItem: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = gt(e).polarItems.indexOf(r);
        i > -1 && (e.polarItems[i] = n);
      },
      prepare: be()
    }
  }
}), { addCartesianGraphicalItem: PD, replaceCartesianGraphicalItem: OD, removeCartesianGraphicalItem: AD, addPolarGraphicalItem: SD, removePolarGraphicalItem: ED, replacePolarGraphicalItem: kD } = Ib.actions, jD = Ib.reducer, ID = (e) => {
  var t = he(), r = re(null);
  return Ke(() => {
    r.current === null ? t(PD(e)) : r.current !== e && t(OD({
      prev: r.current,
      next: e
    })), r.current = e;
  }, [t, e]), Ke(() => () => {
    r.current && (t(AD(r.current)), r.current = null);
  }, [t]), null;
}, vf = /* @__PURE__ */ Ro(ID), CD = (e) => {
  var t = he(), r = re(null);
  return Ke(() => {
    r.current === null ? t(SD(e)) : r.current !== e && t(kD({
      prev: r.current,
      next: e
    })), r.current = e;
  }, [t, e]), Ke(() => () => {
    r.current && (t(ED(r.current)), r.current = null);
  }, [t]), null;
}, Cb = /* @__PURE__ */ Ro(CD), TD = ["key"], MD = [
  "onMouseEnter",
  "onClick",
  "onMouseLeave"
], DD = ["id"], ND = ["id"];
function jr() {
  return jr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, jr.apply(null, arguments);
}
function Nl(e, t) {
  if (e == null) return {};
  var r, n, i = $D(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function $D(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Zh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function _e(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Zh(Object(r), !0).forEach(function(n) {
      LD(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Zh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function LD(e, t, r) {
  return (t = RD(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function RD(e) {
  var t = BD(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function BD(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function zD(e) {
  var t = Ze(() => of(e.children, jl), [e.children]), r = G((n) => ZM(n, e.id, t));
  return r == null ? null : /* @__PURE__ */ y.createElement(jb, { legendPayload: r });
}
function FD(e) {
  if (!(e == null || typeof e == "boolean" || typeof e == "function")) {
    if (/* @__PURE__ */ y.isValidElement(e)) {
      var t, r = (t = e.props) === null || t === void 0 ? void 0 : t.fill;
      return typeof r == "string" ? r : void 0;
    }
    var { fill: n } = e;
    return typeof n == "string" ? n : void 0;
  }
}
var KD = /* @__PURE__ */ y.memo((e) => {
  var { dataKey: t, nameKey: r, sectors: n, stroke: i, strokeWidth: a, fill: o, name: l, hide: u, tooltipType: s, id: c, activeShape: f } = e, d = FD(f), v = {
    dataDefinedOnItem: n.map((h) => {
      var m = h.tooltipPayload;
      return d == null || m == null ? m : m.map((g) => _e(_e({}, g), {}, {
        color: d,
        fill: d
      }));
    }),
    getPosition: (h) => {
      var m;
      return (m = n[Number(h)]) === null || m === void 0 ? void 0 : m.tooltipPosition;
    },
    settings: {
      stroke: i,
      strokeWidth: a,
      fill: o,
      dataKey: t,
      nameKey: r,
      name: Xt(l, t),
      hide: u,
      type: s,
      color: o,
      unit: "",
      graphicalItemId: c
    }
  };
  return /* @__PURE__ */ y.createElement(na, { tooltipEntrySettings: v });
}), WD = (e, t) => e > t ? "start" : e < t ? "end" : "middle", UD = (e, t, r) => Xe(typeof t == "function" ? t(e) : t, r, r * 0.8), qD = (e, t, r) => {
  var { top: n, left: i, width: a, height: o } = t, l = Ly(a, o);
  return {
    cx: i + Xe(e.cx, a, a / 2),
    cy: n + Xe(e.cy, o, o / 2),
    innerRadius: Xe(e.innerRadius, l, 0),
    outerRadius: UD(r, e.outerRadius, l),
    maxRadius: e.maxRadius || Math.sqrt(a * a + o * o) / 2
  };
}, HD = (e, t) => ze(t - e) * Math.min(Math.abs(t - e), 360), VD = (e, t) => {
  if (/* @__PURE__ */ y.isValidElement(e)) return /* @__PURE__ */ y.cloneElement(e, t);
  if (typeof e == "function") return e(t);
  var r = ie("recharts-pie-label-line", typeof e != "boolean" ? e.className : ""), { key: n } = t, i = Nl(t, TD);
  return /* @__PURE__ */ y.createElement(En, jr({}, i, {
    type: "linear",
    className: r
  }));
}, YD = (e, t, r) => {
  if (/* @__PURE__ */ y.isValidElement(e)) return /* @__PURE__ */ y.cloneElement(e, t);
  var n = r;
  if (typeof e == "function" && (n = e(t), /* @__PURE__ */ y.isValidElement(n)))
    return n;
  var i = ie("recharts-pie-label-text", Dl(e));
  return /* @__PURE__ */ y.createElement(Zn, jr({}, t, {
    alignmentBaseline: "middle",
    className: i
  }), n);
};
function GD(e) {
  var { sectors: t, props: r, showLabels: n } = e, { label: i, labelLine: a, dataKey: o } = r;
  if (!n || !i || !t) return null;
  var l = me(r), u = lr(i), s = lr(a), c = typeof i == "object" && "offsetRadius" in i && typeof i.offsetRadius == "number" && i.offsetRadius || 20, f = t.map((d, v) => {
    var h = (d.startAngle + d.endAngle) / 2, m = de(d.cx, d.cy, d.outerRadius + c, h), g = _e(_e(_e(_e({}, l), d), {}, { stroke: "none" }, u), {}, {
      index: v,
      textAnchor: WD(m.x, d.cx)
    }, m), p = _e(_e(_e(_e({}, l), d), {}, {
      fill: "none",
      stroke: d.fill
    }, s), {}, {
      index: v,
      points: [de(d.cx, d.cy, d.outerRadius, h), m],
      key: "line"
    });
    return /* @__PURE__ */ y.createElement(Re, {
      zIndex: we.label,
      key: "label-".concat(d.startAngle, "-").concat(d.endAngle, "-").concat(d.midAngle, "-").concat(v)
    }, /* @__PURE__ */ y.createElement(ve, null, a && VD(a, p), YD(i, g, se(d, o))));
  });
  return /* @__PURE__ */ y.createElement(ve, { className: "recharts-pie-labels" }, f);
}
function XD(e) {
  var { sectors: t, props: r, showLabels: n } = e, { label: i } = r;
  return typeof i == "object" && i != null && "position" in i ? /* @__PURE__ */ y.createElement(ra, { label: i }) : /* @__PURE__ */ y.createElement(GD, {
    sectors: t,
    props: r,
    showLabels: n
  });
}
function ZD(e) {
  var { sectors: t, activeShape: r, inactiveShape: n, allOtherPieProps: i, shape: a, id: o } = e, l = G(kr), u = G(Hc), s = G(V0), { onMouseEnter: c, onClick: f, onMouseLeave: d } = i, v = Nl(i, MD), h = sf(c, i.dataKey, o), m = cf(d), g = ff(f, i.dataKey, o);
  return t == null || t.length === 0 ? null : /* @__PURE__ */ y.createElement(y.Fragment, null, t.map((p, x) => {
    if (p?.startAngle === 0 && p?.endAngle === 0 && t.length !== 1) return null;
    var _ = s == null || s === o, P = String(x) === l && (u == null || i.dataKey === u) && _, A = r && P ? r : l ? n : null, O = _e(_e({}, p), {}, {
      stroke: p.stroke,
      tabIndex: -1,
      [hy]: x,
      [AP]: o
    });
    return /* @__PURE__ */ y.createElement(ve, jr({
      key: "sector-".concat(p?.startAngle, "-").concat(p?.endAngle, "-").concat(p.midAngle, "-").concat(x),
      tabIndex: -1,
      className: "recharts-pie-sector"
    }, nn(v, p, x), {
      onMouseEnter: h(p, x),
      onMouseLeave: m(p, x),
      onClick: g(p, x)
    }), /* @__PURE__ */ y.createElement(uf, jr({
      option: a ?? A,
      index: x,
      shapeType: "sector",
      isActive: P
    }, O)));
  }));
}
function QD(e) {
  var t, { pieSettings: r, displayedData: n, cells: i, offset: a } = e, { cornerRadius: o, startAngle: l, endAngle: u, dataKey: s, nameKey: c, tooltipType: f } = r, d = Math.abs(r.minAngle), v = HD(l, u), h = Math.abs(v), m = n.length <= 1 ? 0 : (t = r.paddingAngle) !== null && t !== void 0 ? t : 0, g = n.filter((j) => se(j, s, 0) !== 0).length, p = (h >= 360 ? g : g - 1) * m, x = n.reduce((j, T) => {
    var M = se(T, s, 0);
    return j + (Z(M) ? M : 0);
  }, 0), _ = d > 0 && x > 0 && n.some((j) => {
    var T = se(j, s, 0), M = (Z(T) ? T : 0) / x;
    return T !== 0 && M * h < d;
  }) ? d : 0, P = h - g * _ - p, A;
  if (x > 0) {
    var O;
    A = n.map((j, T) => {
      var M = se(j, s, 0), F = se(j, c, T), D = qD(r, a, j), L = (Z(M) ? M : 0) / x, $, W = _e(_e({}, j), i && i[T] && i[T].props), N = W != null && "fill" in W && typeof W.fill == "string" ? W.fill : r.fill;
      T ? $ = O.endAngle + ze(v) * m * (M !== 0 ? 1 : 0) : $ = l;
      var U = $ + ze(v) * ((M !== 0 ? _ : 0) + L * P), K = ($ + U) / 2, b = (D.innerRadius + D.outerRadius) / 2, w = [{
        name: F,
        value: M,
        payload: W,
        dataKey: s,
        type: f,
        color: N,
        fill: N,
        graphicalItemId: r.id
      }], E = de(D.cx, D.cy, b, K);
      return O = _e(_e(_e(_e({}, r.presentationProps), {}, {
        percent: L,
        cornerRadius: typeof o == "string" ? parseFloat(o) : o,
        name: F,
        tooltipPayload: w,
        midAngle: K,
        middleRadius: b,
        tooltipPosition: E
      }, W), D), {}, {
        value: M,
        dataKey: s,
        startAngle: $,
        endAngle: U,
        payload: W,
        paddingAngle: M !== 0 ? ze(v) * m : 0
      }), O;
    });
  }
  return A;
}
function JD(e) {
  var { showLabels: t, sectors: r, children: n } = e, i = Ze(() => !t || !r ? [] : r.map((a) => ({
    value: a.value,
    payload: a.payload,
    clockWise: !1,
    parentViewBox: void 0,
    viewBox: {
      cx: a.cx,
      cy: a.cy,
      innerRadius: a.innerRadius,
      outerRadius: a.outerRadius,
      startAngle: a.startAngle,
      endAngle: a.endAngle,
      clockWise: !1
    },
    fill: a.fill
  })), [r, t]);
  return /* @__PURE__ */ y.createElement(_T, { value: t ? i : void 0 }, n);
}
function eN(e) {
  var { props: t, previousSectorsRef: r, id: n } = e, { sectors: i, isAnimationActive: a, animationBegin: o, animationDuration: l, animationEasing: u, activeShape: s, inactiveShape: c, onAnimationStart: f, onAnimationEnd: d } = t, v = ln(t, "recharts-pie-"), h = r.current, [m, g] = ke(!1), p = ce(() => {
    typeof d == "function" && d(), g(!1);
  }, [d]), x = ce(() => {
    typeof f == "function" && f(), g(!0);
  }, [f]);
  return /* @__PURE__ */ y.createElement(JD, {
    showLabels: !m,
    sectors: i
  }, /* @__PURE__ */ y.createElement(on, {
    animationId: v,
    begin: o,
    duration: l,
    isActive: a,
    easing: u,
    onAnimationStart: x,
    onAnimationEnd: p,
    key: v
  }, (_) => {
    var P, A = [], O = i && i[0], j = (P = O?.startAngle) !== null && P !== void 0 ? P : 0;
    return i?.forEach((T, M) => {
      var F = h && h[M], D = M > 0 ? (0, Gr.default)(T, "paddingAngle", 0) : 0;
      if (F) {
        var L = ue(F.endAngle - F.startAngle, T.endAngle - T.startAngle, _), $ = _e(_e({}, T), {}, {
          startAngle: j + D,
          endAngle: j + L + D
        });
        A.push($), j = $.endAngle;
      } else {
        var { endAngle: W, startAngle: N } = T, U = ue(0, W - N, _), K = _e(_e({}, T), {}, {
          startAngle: j + D,
          endAngle: j + U + D
        });
        A.push(K), j = K.endAngle;
      }
    }), r.current = A, /* @__PURE__ */ y.createElement(ve, null, /* @__PURE__ */ y.createElement(ZD, {
      sectors: A,
      activeShape: s,
      inactiveShape: c,
      allOtherPieProps: t,
      shape: t.shape,
      id: n
    }));
  }), /* @__PURE__ */ y.createElement(XD, {
    showLabels: !m,
    sectors: i,
    props: t
  }), t.children);
}
var tN = {
  animationBegin: 400,
  animationDuration: 1500,
  animationEasing: "ease",
  cx: "50%",
  cy: "50%",
  dataKey: "value",
  endAngle: 360,
  fill: "#808080",
  hide: !1,
  innerRadius: 0,
  isAnimationActive: "auto",
  label: !1,
  labelLine: !0,
  legendType: "rect",
  minAngle: 0,
  nameKey: "name",
  outerRadius: "80%",
  paddingAngle: 0,
  rootTabIndex: 0,
  startAngle: 0,
  stroke: "#fff",
  zIndex: we.area
};
function rN(e) {
  var { id: t } = e, r = Nl(e, DD), { hide: n, className: i, rootTabIndex: a } = e, o = Ze(() => of(e.children, jl), [e.children]), l = G((c) => QM(c, t, o)), u = re(null), s = ie("recharts-pie", i);
  return n || l == null ? (u.current = null, /* @__PURE__ */ y.createElement(ve, {
    tabIndex: a,
    className: s
  })) : /* @__PURE__ */ y.createElement(Re, { zIndex: e.zIndex }, /* @__PURE__ */ y.createElement(KD, {
    dataKey: e.dataKey,
    nameKey: e.nameKey,
    sectors: l,
    stroke: e.stroke,
    strokeWidth: e.strokeWidth,
    fill: e.fill,
    name: e.name,
    hide: e.hide,
    tooltipType: e.tooltipType,
    id: t,
    activeShape: e.activeShape
  }), /* @__PURE__ */ y.createElement(ve, {
    tabIndex: a,
    className: s
  }, /* @__PURE__ */ y.createElement(eN, {
    props: _e(_e({}, r), {}, { sectors: l }),
    previousSectorsRef: u,
    id: t
  })));
}
function nN(e) {
  var t = ge(e, tN), { id: r } = t, n = Nl(t, ND), i = me(n);
  return /* @__PURE__ */ y.createElement(ia, {
    id: r,
    type: "pie"
  }, (a) => /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Cb, {
    type: "pie",
    id: a,
    data: n.data,
    dataKey: n.dataKey,
    hide: n.hide,
    angleAxisId: 0,
    radiusAxisId: 0,
    name: n.name,
    nameKey: n.nameKey,
    tooltipType: n.tooltipType,
    legendType: n.legendType,
    fill: n.fill,
    cx: n.cx,
    cy: n.cy,
    startAngle: n.startAngle,
    endAngle: n.endAngle,
    paddingAngle: n.paddingAngle,
    minAngle: n.minAngle,
    innerRadius: n.innerRadius,
    outerRadius: n.outerRadius,
    cornerRadius: n.cornerRadius,
    presentationProps: i,
    maxRadius: t.maxRadius
  }), /* @__PURE__ */ y.createElement(zD, jr({}, n, { id: a })), /* @__PURE__ */ y.createElement(rN, jr({}, n, { id: a }))));
}
var iN = nN;
iN.displayName = "Pie";
var aN = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r[r.length - 1];
  }
  e.last = t;
})), oN = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return Array.isArray(r) ? r : Array.from(r);
  }
  e.toArray = t;
})), lN = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = aN(), r = oN(), n = Ms();
  function i(a) {
    if (n.isArrayLike(a))
      return t.last(r.toArray(a));
  }
  e.last = i;
})), uN = /* @__PURE__ */ J(((e, t) => {
  t.exports = lN().last;
})), sN = ["points"];
function Qh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function cu(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Qh(Object(r), !0).forEach(function(n) {
      cN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Qh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function cN(e, t, r) {
  return (t = fN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function fN(e) {
  var t = dN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function dN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Eo() {
  return Eo = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Eo.apply(null, arguments);
}
function vN(e, t) {
  if (e == null) return {};
  var r, n, i = hN(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function hN(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function pN(e) {
  var { option: t, dotProps: r, className: n } = e;
  if (/* @__PURE__ */ lt(t)) return /* @__PURE__ */ zn(t, r);
  if (typeof t == "function") return t(r);
  var i = ie(n, typeof t != "boolean" ? t.className : ""), a = r ?? {}, { points: o } = a, l = vN(a, sN);
  return /* @__PURE__ */ y.createElement(Qc, Eo({}, l, { className: i }));
}
function mN(e, t) {
  return e == null ? !1 : t ? !0 : e.length === 1;
}
function hf(e) {
  var { points: t, dot: r, className: n, dotClassName: i, dataKey: a, baseProps: o, needClip: l, clipPathId: u, zIndex: s = we.scatter } = e;
  if (!mN(t, r)) return null;
  var c = lf(r), f = ew(r), d = t.map((h, m) => {
    var g, p, x = cu(cu(cu({ r: 3 }, o), f), {}, {
      index: m,
      cx: (g = h.x) !== null && g !== void 0 ? g : void 0,
      cy: (p = h.y) !== null && p !== void 0 ? p : void 0,
      dataKey: a,
      value: h.value,
      payload: h.payload,
      points: t
    });
    return /* @__PURE__ */ y.createElement(pN, {
      key: "dot-".concat(m),
      option: r,
      dotProps: x,
      className: i
    });
  }), v = {};
  return l && u != null && (v.clipPath = "url(#clipPath-".concat(c ? "" : "dots-").concat(u, ")")), /* @__PURE__ */ y.createElement(Re, { zIndex: s }, /* @__PURE__ */ y.createElement(ve, Eo({ className: n }, v), d));
}
function Jh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function ep(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Jh(Object(r), !0).forEach(function(n) {
      yN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Jh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function yN(e, t, r) {
  return (t = gN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function gN(e) {
  var t = bN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function bN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Tb = Qe({
  name: "cartesianAxis",
  initialState: {
    xAxis: {},
    yAxis: {},
    zAxis: {}
  },
  reducers: {
    addXAxis: {
      reducer(e, t) {
        e.xAxis[t.payload.id] = t.payload;
      },
      prepare: be()
    },
    replaceXAxis: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload;
        e.xAxis[r.id] !== void 0 && (r.id !== n.id && delete e.xAxis[r.id], e.xAxis[n.id] = n);
      },
      prepare: be()
    },
    removeXAxis: {
      reducer(e, t) {
        delete e.xAxis[t.payload.id];
      },
      prepare: be()
    },
    addYAxis: {
      reducer(e, t) {
        e.yAxis[t.payload.id] = t.payload;
      },
      prepare: be()
    },
    replaceYAxis: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload;
        e.yAxis[r.id] !== void 0 && (r.id !== n.id && delete e.yAxis[r.id], e.yAxis[n.id] = n);
      },
      prepare: be()
    },
    removeYAxis: {
      reducer(e, t) {
        delete e.yAxis[t.payload.id];
      },
      prepare: be()
    },
    addZAxis: {
      reducer(e, t) {
        e.zAxis[t.payload.id] = t.payload;
      },
      prepare: be()
    },
    replaceZAxis: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload;
        e.zAxis[r.id] !== void 0 && (r.id !== n.id && delete e.zAxis[r.id], e.zAxis[n.id] = n);
      },
      prepare: be()
    },
    removeZAxis: {
      reducer(e, t) {
        delete e.zAxis[t.payload.id];
      },
      prepare: be()
    },
    updateYAxisWidth(e, t) {
      var { id: r, width: n } = t.payload, i = e.yAxis[r];
      if (i) {
        var a, o = i.widthHistory || [];
        if (o.length === 3 && o[0] === o[2] && n === o[1] && n !== i.width && Math.abs(n - ((a = o[0]) !== null && a !== void 0 ? a : 0)) <= 1) return;
        var l = [...o, n].slice(-3);
        e.yAxis[r] = ep(ep({}, i), {}, {
          width: n,
          widthHistory: l
        });
      }
    }
  }
}), { addXAxis: wN, replaceXAxis: xN, removeXAxis: _N, addYAxis: PN, replaceYAxis: ON, removeYAxis: AN, addZAxis: KF, replaceZAxis: WF, removeZAxis: UF, updateYAxisWidth: SN } = Tb.actions, EN = Tb.reducer, kN = C([Ne], (e) => ({
  top: e.top,
  bottom: e.bottom,
  left: e.left,
  right: e.right
})), jN = C([
  kN,
  dr,
  vr
], (e, t, r) => {
  if (!(!e || t == null || r == null))
    return {
      x: e.left,
      y: e.top,
      width: Math.max(0, t - e.left - e.right),
      height: Math.max(0, r - e.top - e.bottom)
    };
}), $l = () => G(jN), IN = () => G(dI);
function tp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function fu(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? tp(Object(r), !0).forEach(function(n) {
      CN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : tp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function CN(e, t, r) {
  return (t = TN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function TN(e) {
  var t = MN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function MN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var DN = (e) => {
  var { point: t, childIndex: r, mainColor: n, activeDot: i, dataKey: a, clipPath: o } = e;
  if (i === !1 || t.x == null || t.y == null) return null;
  var l = fu(fu(fu({}, {
    index: r,
    dataKey: a,
    cx: t.x,
    cy: t.y,
    r: 4,
    fill: n ?? "none",
    strokeWidth: 2,
    stroke: "#fff",
    payload: t.payload,
    value: t.value
  }), lr(i)), Ts(i)), u;
  return /* @__PURE__ */ lt(i) ? u = /* @__PURE__ */ zn(i, l) : typeof i == "function" ? u = i(l) : u = /* @__PURE__ */ y.createElement(Qc, l), /* @__PURE__ */ y.createElement(ve, {
    className: "recharts-active-dot",
    clipPath: o
  }, u);
};
function ko(e) {
  var { points: t, mainColor: r, activeDot: n, itemDataKey: i, clipPath: a, zIndex: o = we.activeDot } = e, l = G(kr), u = IN();
  if (t == null || u == null) return null;
  var s = t.find((c) => u.includes(c.payload));
  return pe(s) ? null : /* @__PURE__ */ y.createElement(Re, { zIndex: o }, /* @__PURE__ */ y.createElement(DN, {
    point: s,
    childIndex: Number(l),
    mainColor: r,
    dataKey: i,
    activeDot: n,
    clipPath: a
  }));
}
function rp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function jo(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? rp(Object(r), !0).forEach(function(n) {
      NN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : rp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function NN(e, t, r) {
  return (t = $N(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function $N(e) {
  var t = LN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function LN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Mb = (e, t) => Qn(e, "radiusAxis", t), RN = C([Mb], (e) => {
  if (e != null)
    return { scale: e };
}), BN = C([Wi, Mb], (e, t) => {
  if (!(e == null || t == null))
    return jo(jo({}, e), {}, { scale: t });
}), zN = (e, t, r, n) => Jn(e, "radiusAxis", t, n), Db = (e, t, r) => Un(e, r), Nb = (e, t, r) => Qn(e, "angleAxis", r), FN = C([Db, Nb], (e, t) => {
  if (!(e == null || t == null))
    return jo(jo({}, e), {}, { scale: t });
}), KN = (e, t, r, n) => Jn(e, "angleAxis", r, n), WN = C([
  Db,
  Nb,
  qn
], (e, t, r) => {
  if (!(r == null || t == null))
    return {
      scale: t,
      type: e.type,
      dataKey: e.dataKey,
      cx: r.cx,
      cy: r.cy
    };
}), UN = (e, t, r, n, i) => i, qN = C([
  oe,
  BN,
  zN,
  FN,
  KN
], (e, t, r, n, i) => wt(e, "radiusAxis") ? Ht(t, r, !1) : Ht(n, i, !1)), HN = C([Jc, UN], (e, t) => {
  if (e != null) {
    var r = e.find((n) => n.type === "radar" && t === n.id);
    return r?.dataKey;
  }
}), VN = C([
  RN,
  WN,
  Kn,
  HN,
  qN
], (e, t, r, n, i) => {
  var { chartData: a, dataStartIndex: o, dataEndIndex: l } = r;
  if (!(e == null || t == null || a == null || i == null || n == null))
    return i$({
      radiusAxis: e,
      angleAxis: t,
      displayedData: a.slice(o, l + 1),
      dataKey: n,
      bandSize: i
    });
}), YN = /* @__PURE__ */ Mt(uN()), GN = ["id"];
function Mi() {
  return Mi = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Mi.apply(null, arguments);
}
function np(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function it(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? np(Object(r), !0).forEach(function(n) {
      XN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : np(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function XN(e, t, r) {
  return (t = ZN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function ZN(e) {
  var t = QN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function QN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function JN(e, t) {
  if (e == null) return {};
  var r, n, i = e$(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function e$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function pf(e, t) {
  return e && e !== "none" ? e : t;
}
var t$ = (e) => {
  var { dataKey: t, name: r, stroke: n, fill: i, legendType: a, hide: o } = e;
  return [{
    inactive: o,
    dataKey: t,
    type: a,
    color: pf(n, i),
    value: Xt(r, t),
    payload: e
  }];
}, r$ = /* @__PURE__ */ y.memo((e) => {
  var { dataKey: t, stroke: r, strokeWidth: n, fill: i, name: a, hide: o, tooltipType: l, id: u } = e, s = {
    dataDefinedOnItem: void 0,
    getPosition: Dt,
    settings: {
      stroke: r,
      strokeWidth: n,
      fill: i,
      nameKey: void 0,
      dataKey: t,
      name: Xt(a, t),
      hide: o,
      type: l,
      color: pf(r, i),
      unit: "",
      graphicalItemId: u
    }
  };
  return /* @__PURE__ */ y.createElement(na, { tooltipEntrySettings: s });
});
function n$(e) {
  var { points: t, props: r } = e, { dot: n, dataKey: i } = r, { id: a } = r, o = me(JN(r, GN));
  return /* @__PURE__ */ y.createElement(hf, {
    points: t,
    dot: n,
    className: "recharts-radar-dots",
    dotClassName: "recharts-radar-dot",
    dataKey: i,
    baseProps: o
  });
}
function i$(e) {
  var { radiusAxis: t, angleAxis: r, displayedData: n, dataKey: i, bandSize: a } = e, { cx: o, cy: l } = r, u = !1, s = [], c = r.type !== "number" ? a ?? 0 : 0;
  n.forEach((d, v) => {
    var h, m, g = se(d, r.dataKey, v), p = se(d, i), x = ((h = r.scale.map(g)) !== null && h !== void 0 ? h : 0) + c, _ = Array.isArray(p) ? (0, YN.default)(p) : p, P = pe(_) ? 0 : (m = t.scale.map(_)) !== null && m !== void 0 ? m : 0;
    Array.isArray(p) && p.length >= 2 && (u = !0), s.push(it(it({}, de(o, l, P, x)), {}, {
      name: g,
      value: p,
      cx: o,
      cy: l,
      radius: P,
      angle: x,
      payload: d
    }));
  });
  var f = [];
  return u && s.forEach((d) => {
    if (Array.isArray(d.value)) {
      var v, h = d.value[0], m = pe(h) ? 0 : (v = t.scale.map(h)) !== null && v !== void 0 ? v : 0;
      f.push(it(it({}, d), {}, { radius: m }, de(o, l, m, d.angle)));
    } else f.push(d);
  }), {
    points: s,
    isRange: u,
    baseLinePoints: f
  };
}
function a$(e) {
  var { showLabels: t, points: r, children: n } = e, i = r.map((a) => {
    var o, l = {
      x: a.x,
      y: a.y,
      width: 0,
      lowerWidth: 0,
      upperWidth: 0,
      height: 0
    };
    return it(it({}, l), {}, {
      value: (o = a.value) !== null && o !== void 0 ? o : "",
      payload: a.payload,
      parentViewBox: void 0,
      viewBox: l,
      fill: void 0
    });
  });
  return /* @__PURE__ */ y.createElement(Il, { value: t ? i : void 0 }, n);
}
function o$(e) {
  var { points: t, baseLinePoints: r, props: n } = e;
  if (t == null) return null;
  var { shape: i, isRange: a, connectNulls: o } = n, l = (c) => {
    var { onMouseEnter: f } = n;
    f && f(n, c);
  }, u = (c) => {
    var { onMouseLeave: f } = n;
    f && f(n, c);
  }, s;
  return /* @__PURE__ */ y.isValidElement(i) ? s = /* @__PURE__ */ y.cloneElement(i, it(it({}, n), {}, { points: t })) : typeof i == "function" ? s = i(it(it({}, n), {}, { points: t })) : s = /* @__PURE__ */ y.createElement(wb, Mi({}, Ee(n), {
    onMouseEnter: l,
    onMouseLeave: u,
    points: t,
    baseLinePoints: a ? r : void 0,
    connectNulls: o
  })), /* @__PURE__ */ y.createElement(ve, { className: "recharts-radar-polygon" }, s, /* @__PURE__ */ y.createElement(n$, {
    props: n,
    points: t
  }));
}
var ip = (e, t, r) => (n, i) => {
  var a = e && e[Math.floor(i * t)];
  return a ? it(it({}, n), {}, {
    x: ue(a.x, n.x, r),
    y: ue(a.y, n.y, r)
  }) : it(it({}, n), {}, {
    x: ue(n.cx, n.x, r),
    y: ue(n.cy, n.y, r)
  });
};
function l$(e) {
  var { props: t, previousPointsRef: r, previousBaseLinePointsRef: n } = e, { points: i, baseLinePoints: a, isAnimationActive: o, animationBegin: l, animationDuration: u, animationEasing: s, onAnimationEnd: c, onAnimationStart: f } = t, d = r.current, v = n.current, h = d ? d.length / i.length : 1, m = v ? v.length / a.length : 1, g = ln(t, "recharts-radar-"), [p, x] = ke(!1), _ = !p, P = ce(() => {
    typeof c == "function" && c(), x(!1);
  }, [c]), A = ce(() => {
    typeof f == "function" && f(), x(!0);
  }, [f]);
  return /* @__PURE__ */ y.createElement(a$, {
    showLabels: _,
    points: i
  }, /* @__PURE__ */ y.createElement(on, {
    animationId: g,
    begin: l,
    duration: u,
    isActive: o,
    easing: s,
    key: "radar-".concat(g),
    onAnimationEnd: P,
    onAnimationStart: A
  }, (O) => {
    var j = O === 1 ? i : i.map(ip(d, h, O)), T = O === 1 ? a : a?.map(ip(v, m, O));
    return O > 0 && (r.current = j, n.current = T), /* @__PURE__ */ y.createElement(o$, {
      points: j,
      baseLinePoints: T,
      props: t
    });
  }), /* @__PURE__ */ y.createElement(ra, { label: t.label }), t.children);
}
function u$(e) {
  var t = re(void 0), r = re(void 0);
  return /* @__PURE__ */ y.createElement(l$, {
    props: e,
    previousPointsRef: t,
    previousBaseLinePointsRef: r
  });
}
var s$ = {
  activeDot: !0,
  angleAxisId: 0,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease",
  dot: !1,
  hide: !1,
  isAnimationActive: "auto",
  label: !1,
  legendType: "rect",
  radiusAxisId: 0,
  zIndex: we.area
};
function c$(e) {
  var { hide: t, className: r, points: n } = e;
  if (t) return null;
  var i = ie("recharts-radar", r);
  return /* @__PURE__ */ y.createElement(Re, { zIndex: e.zIndex }, /* @__PURE__ */ y.createElement(ve, { className: i }, /* @__PURE__ */ y.createElement(u$, e)), /* @__PURE__ */ y.createElement(ko, {
    points: n,
    mainColor: pf(e.stroke, e.fill),
    itemDataKey: e.dataKey,
    activeDot: e.activeDot
  }));
}
function f$(e) {
  var t = Ce(), r = G((n) => VN(n, e.radiusAxisId, e.angleAxisId, t, e.id));
  return r?.points == null ? null : /* @__PURE__ */ y.createElement(c$, Mi({}, e, {
    points: r?.points,
    baseLinePoints: r?.baseLinePoints,
    isRange: r?.isRange
  }));
}
function d$(e) {
  var t = ge(e, s$);
  return /* @__PURE__ */ y.createElement(ia, {
    id: t.id,
    type: "radar"
  }, (r) => /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Cb, {
    type: "radar",
    id: r,
    data: void 0,
    dataKey: t.dataKey,
    hide: t.hide,
    angleAxisId: t.angleAxisId,
    radiusAxisId: t.radiusAxisId
  }), /* @__PURE__ */ y.createElement(jb, { legendPayload: t$(t) }), /* @__PURE__ */ y.createElement(r$, {
    dataKey: t.dataKey,
    stroke: t.stroke,
    strokeWidth: t.strokeWidth,
    fill: t.fill,
    name: t.name,
    hide: t.hide,
    tooltipType: t.tooltipType,
    id: r
  }), /* @__PURE__ */ y.createElement(f$, Mi({}, t, { id: r }))));
}
d$.displayName = "Radar";
var ap = (e, t, r) => {
  var n = r ?? e;
  if (!pe(n))
    return Xe(n, t, 0);
}, v$ = (e, t, r) => {
  var n = {}, i = e.filter(dl), a = e.filter((s) => s.stackId == null), o = i.reduce((s, c) => {
    var f = s[c.stackId];
    return f == null && (f = []), f.push(c), s[c.stackId] = f, s;
  }, n), l = Object.entries(o).map((s) => {
    var c, [f, d] = s;
    return {
      stackId: f,
      dataKeys: d.map((v) => v.dataKey),
      barSize: ap(t, r, (c = d[0]) === null || c === void 0 ? void 0 : c.barSize)
    };
  }), u = a.map((s) => ({
    stackId: void 0,
    dataKeys: [s.dataKey].filter((c) => c != null),
    barSize: ap(t, r, s.barSize)
  }));
  return [...l, ...u];
};
function op(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Oa(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? op(Object(r), !0).forEach(function(n) {
      h$(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : op(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function h$(e, t, r) {
  return (t = p$(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function p$(e) {
  var t = m$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function m$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function y$(e, t, r, n, i) {
  var a, o = n.length;
  if (!(o < 1)) {
    var l = Xe(e, r, 0, !0), u, s = [];
    if (ae((a = n[0]) === null || a === void 0 ? void 0 : a.barSize)) {
      var c = !1, f = r / o, d = n.reduce((p, x) => p + (x.barSize || 0), 0);
      d += (o - 1) * l, d >= r && (d -= (o - 1) * l, l = 0), d >= r && f > 0 && (c = !0, f *= 0.9, d = o * f);
      var v = {
        offset: ((r - d) / 2 >> 0) - l,
        size: 0
      };
      u = n.reduce((p, x) => {
        var _, P = {
          stackId: x.stackId,
          dataKeys: x.dataKeys,
          position: {
            offset: v.offset + v.size + l,
            size: c ? f : (_ = x.barSize) !== null && _ !== void 0 ? _ : 0
          }
        }, A = [...p, P];
        return v = P.position, A;
      }, s);
    } else {
      var h = Xe(t, r, 0, !0);
      r - 2 * h - (o - 1) * l <= 0 && (l = 0);
      var m = (r - 2 * h - (o - 1) * l) / o;
      m > 1 && (m >>= 0);
      var g = ae(i) ? Math.min(m, i) : m;
      u = n.reduce((p, x, _) => [...p, {
        stackId: x.stackId,
        dataKeys: x.dataKeys,
        position: {
          offset: h + (m + l) * _ + (m - g) / 2,
          size: g
        }
      }], s);
    }
    return u;
  }
}
var g$ = (e, t, r, n, i, a, o) => {
  var l = pe(o) ? t : o, u = y$(r, n, i !== a ? i : a, e, l);
  return i !== a && u != null && (u = u.map((s) => Oa(Oa({}, s), {}, { position: Oa(Oa({}, s.position), {}, { offset: s.position.offset - i / 2 }) }))), u;
}, b$ = (e, t) => {
  var r = fl(t);
  if (!(!e || r == null || t == null)) {
    var { stackId: n } = t;
    if (n != null) {
      var i = e[n];
      if (i) {
        var { stackedData: a } = i;
        if (a)
          return a.find((o) => o.key === r);
      }
    }
  }
}, w$ = (e, t) => {
  if (!(e == null || t == null)) {
    var r = e.find((n) => n.stackId === t.stackId && t.dataKey != null && n.dataKeys.includes(t.dataKey));
    if (r != null)
      return r.position;
  }
};
function x$(e, t) {
  return e && typeof e == "object" && "zIndex" in e && typeof e.zIndex == "number" && ae(e.zIndex) ? e.zIndex : t;
}
var $b = (e) => {
  var { chartData: t } = e, r = he(), n = Ce();
  return xe(() => n ? () => {
  } : (r(sh(t)), () => {
    r(sh(void 0));
  }), [
    t,
    r,
    n
  ]), null;
}, lp = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  padding: {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  }
}, Lb = Qe({
  name: "brush",
  initialState: lp,
  reducers: { setBrushSettings(e, t) {
    return t.payload == null ? lp : t.payload;
  } }
}), { setBrushSettings: qF } = Lb.actions, _$ = Lb.reducer;
function P$(e) {
  return (e % 180 + 180) % 180;
}
var O$ = function(t) {
  var { width: r, height: n } = t, i = P$(arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0) * Math.PI / 180, a = Math.atan(n / r), o = i > a && i < Math.PI - a ? n / Math.sin(i) : r / Math.cos(i);
  return Math.abs(o);
}, A$ = {
  dots: [],
  areas: [],
  lines: []
}, Rb = Qe({
  name: "referenceElements",
  initialState: A$,
  reducers: {
    addDot: (e, t) => {
      e.dots.push(t.payload);
    },
    removeDot: (e, t) => {
      var r = gt(e).dots.findIndex((n) => n === t.payload);
      r !== -1 && e.dots.splice(r, 1);
    },
    addArea: (e, t) => {
      e.areas.push(t.payload);
    },
    removeArea: (e, t) => {
      var r = gt(e).areas.findIndex((n) => n === t.payload);
      r !== -1 && e.areas.splice(r, 1);
    },
    addLine: (e, t) => {
      e.lines.push(t.payload);
    },
    removeLine: (e, t) => {
      var r = gt(e).lines.findIndex((n) => n === t.payload);
      r !== -1 && e.lines.splice(r, 1);
    }
  }
}), { addDot: HF, removeDot: VF, addArea: YF, removeArea: GF, addLine: XF, removeLine: ZF } = Rb.actions, S$ = Rb.reducer, E$ = /* @__PURE__ */ at(void 0), k$ = (e) => {
  var { children: t } = e, [r] = ke("".concat(bi("recharts"), "-clip")), n = $l();
  if (n == null) return null;
  var { x: i, y: a, width: o, height: l } = n;
  return /* @__PURE__ */ y.createElement(E$.Provider, { value: r }, /* @__PURE__ */ y.createElement("defs", null, /* @__PURE__ */ y.createElement("clipPath", { id: r }, /* @__PURE__ */ y.createElement("rect", {
    x: i,
    y: a,
    height: l,
    width: o
  }))), t);
};
function Bb(e, t) {
  if (t < 1) return [];
  if (t === 1) return e;
  for (var r = [], n = 0; n < e.length; n += t) {
    var i = e[n];
    i !== void 0 && r.push(i);
  }
  return r;
}
function j$(e, t, r) {
  return O$({
    width: e.width + t.width,
    height: e.height + t.height
  }, r);
}
function I$(e, t, r) {
  var n = r === "width", { x: i, y: a, width: o, height: l } = e;
  return t === 1 ? {
    start: n ? i : a,
    end: n ? i + o : a + l
  } : {
    start: n ? i + o : a + l,
    end: n ? i : a
  };
}
function Di(e, t, r, n, i) {
  if (e * t < e * n || e * t > e * i) return !1;
  var a = r();
  return e * (t - e * a / 2 - n) >= 0 && e * (t + e * a / 2 - i) <= 0;
}
function C$(e, t) {
  return Bb(e, t + 1);
}
function T$(e, t, r, n, i) {
  for (var a = (n || []).slice(), { start: o, end: l } = t, u = 0, s = 1, c = o, f = function() {
    var h = n?.[u];
    if (h === void 0) return { v: Bb(n, s) };
    var m = u, g, p = () => (g === void 0 && (g = r(h, m)), g), x = h.coordinate, _ = u === 0 || Di(e, x, p, c, l);
    _ || (u = 0, c = o, s += 1), _ && (c = x + e * (p() / 2 + i), u += s);
  }, d; s <= a.length; )
    if (d = f(), d) return d.v;
  return [];
}
function M$(e, t, r, n, i) {
  var a = (n || []).slice().length;
  if (a === 0) return [];
  for (var { start: o, end: l } = t, u = 1; u <= a; u++) {
    for (var s = (a - 1) % u, c = o, f = !0, d = function() {
      var _ = n[h];
      if (_ == null) return 0;
      var P = h, A, O = () => (A === void 0 && (A = r(_, P)), A), j = _.coordinate, T = h === s || Di(e, j, O, c, l);
      if (!T)
        return f = !1, 1;
      T && (c = j + e * (O() / 2 + i));
    }, v, h = s; h < a && (v = d(), !(v !== 0 && v === 1)); h += u)
      ;
    if (f) {
      for (var m = [], g = s; g < a; g += u) {
        var p = n[g];
        p != null && m.push(p);
      }
      return m;
    }
  }
  return [];
}
function up(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Ve(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? up(Object(r), !0).forEach(function(n) {
      D$(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : up(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function D$(e, t, r) {
  return (t = N$(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function N$(e) {
  var t = $$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function $$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function L$(e, t, r, n, i) {
  for (var a = (n || []).slice(), o = a.length, { start: l } = t, { end: u } = t, s = function(d) {
    var v = a[d];
    if (v == null) return 1;
    var h = v, m, g = () => (m === void 0 && (m = r(v, d)), m);
    if (d === o - 1) {
      var p = e * (h.coordinate + e * g() / 2 - u);
      a[d] = h = Ve(Ve({}, h), {}, { tickCoord: p > 0 ? h.coordinate - p * e : h.coordinate });
    } else a[d] = h = Ve(Ve({}, h), {}, { tickCoord: h.coordinate });
    h.tickCoord != null && Di(e, h.tickCoord, g, l, u) && (u = h.tickCoord - e * (g() / 2 + i), a[d] = Ve(Ve({}, h), {}, { isShow: !0 }));
  }, c = o - 1; c >= 0; c--) s(c);
  return a;
}
function R$(e, t, r, n, i, a) {
  var o = (n || []).slice(), l = o.length, { start: u, end: s } = t;
  if (a) {
    var c = n[l - 1];
    if (c != null) {
      var f = r(c, l - 1), d = e * (c.coordinate + e * f / 2 - s);
      o[l - 1] = c = Ve(Ve({}, c), {}, { tickCoord: d > 0 ? c.coordinate - d * e : c.coordinate }), c.tickCoord != null && Di(e, c.tickCoord, () => f, u, s) && (s = c.tickCoord - e * (f / 2 + i), o[l - 1] = Ve(Ve({}, c), {}, { isShow: !0 }));
    }
  }
  for (var v = a ? l - 1 : l, h = function(p) {
    var x = o[p];
    if (x == null) return 1;
    var _ = x, P, A = () => (P === void 0 && (P = r(x, p)), P);
    if (p === 0) {
      var O = e * (_.coordinate - e * A() / 2 - u);
      o[p] = _ = Ve(Ve({}, _), {}, { tickCoord: O < 0 ? _.coordinate - O * e : _.coordinate });
    } else o[p] = _ = Ve(Ve({}, _), {}, { tickCoord: _.coordinate });
    _.tickCoord != null && Di(e, _.tickCoord, A, u, s) && (u = _.tickCoord + e * (A() / 2 + i), o[p] = Ve(Ve({}, _), {}, { isShow: !0 }));
  }, m = 0; m < v; m++) h(m);
  return o;
}
function mf(e, t, r) {
  var { tick: n, ticks: i, viewBox: a, minTickGap: o, orientation: l, interval: u, tickFormatter: s, unit: c, angle: f } = e;
  if (!i || !i.length || !n) return [];
  if (Z(u) || Fn.isSsr) {
    var d;
    return (d = C$(i, Z(u) ? u : 0)) !== null && d !== void 0 ? d : [];
  }
  var v = [], h = l === "top" || l === "bottom" ? "width" : "height", m = c && h === "width" ? yi(c, {
    fontSize: t,
    letterSpacing: r
  }) : {
    width: 0,
    height: 0
  }, g = (A, O) => {
    var j = typeof s == "function" ? s(A.value, O) : A.value;
    return h === "width" ? j$(yi(j, {
      fontSize: t,
      letterSpacing: r
    }), m, f) : yi(j, {
      fontSize: t,
      letterSpacing: r
    })[h];
  }, p = i[0], x = i[1], _ = i.length >= 2 && p != null && x != null ? ze(x.coordinate - p.coordinate) : 1, P = I$(a, _, h);
  return u === "equidistantPreserveStart" ? T$(_, P, g, i, o) : u === "equidistantPreserveEnd" ? M$(_, P, g, i, o) : (u === "preserveStart" || u === "preserveStartEnd" ? v = R$(_, P, g, i, o, u === "preserveStartEnd") : v = L$(_, P, g, i, o), v.filter((A) => A.isShow));
}
var B$ = (e) => {
  var { ticks: t, label: r, labelGapWithTick: n = 5, tickSize: i = 0, tickMargin: a = 0 } = e, o = 0;
  if (t) {
    Array.from(t).forEach((c) => {
      if (c) {
        var f = c.getBoundingClientRect();
        f.width > o && (o = f.width);
      }
    });
    var l = r ? r.getBoundingClientRect().width : 0, u = i + a, s = o + u + l + (r ? n : 0);
    return Math.round(s);
  }
  return 0;
}, z$ = {
  xAxis: {},
  yAxis: {}
}, zb = Qe({
  name: "renderedTicks",
  initialState: z$,
  reducers: {
    setRenderedTicks: (e, t) => {
      var { axisType: r, axisId: n, ticks: i } = t.payload;
      e[r][n] = i;
    },
    removeRenderedTicks: (e, t) => {
      var { axisType: r, axisId: n } = t.payload;
      delete e[r][n];
    }
  }
}), { setRenderedTicks: F$, removeRenderedTicks: K$ } = zb.actions, W$ = zb.reducer, U$ = [
  "axisLine",
  "width",
  "height",
  "className",
  "hide",
  "ticks",
  "axisType",
  "axisId"
];
function q$(e, t) {
  if (e == null) return {};
  var r, n, i = H$(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function H$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function rn() {
  return rn = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, rn.apply(null, arguments);
}
function sp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Ae(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? sp(Object(r), !0).forEach(function(n) {
      V$(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : sp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function V$(e, t, r) {
  return (t = Y$(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function Y$(e) {
  var t = G$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function G$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var or = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  viewBox: {
    x: 0,
    y: 0,
    width: 0,
    height: 0
  },
  orientation: "bottom",
  ticks: [],
  stroke: "#666",
  tickLine: !0,
  axisLine: !0,
  tick: !0,
  mirror: !1,
  minTickGap: 5,
  tickSize: 6,
  tickMargin: 2,
  interval: "preserveEnd",
  zIndex: we.axis
};
function X$(e) {
  var { x: t, y: r, width: n, height: i, orientation: a, mirror: o, axisLine: l, otherSvgProps: u } = e;
  if (!l) return null;
  var s = Ae(Ae(Ae({}, u), me(l)), {}, { fill: "none" });
  if (a === "top" || a === "bottom") {
    var c = +(a === "top" && !o || a === "bottom" && o);
    s = Ae(Ae({}, s), {}, {
      x1: t,
      y1: r + c * i,
      x2: t + n,
      y2: r + c * i
    });
  } else {
    var f = +(a === "left" && !o || a === "right" && o);
    s = Ae(Ae({}, s), {}, {
      x1: t + f * n,
      y1: r,
      x2: t + f * n,
      y2: r + i
    });
  }
  return /* @__PURE__ */ y.createElement("line", rn({}, s, { className: ie("recharts-cartesian-axis-line", (0, Gr.default)(l, "className")) }));
}
function Z$(e, t, r, n, i, a, o, l, u) {
  var s, c, f, d, v, h, m = l ? -1 : 1, g = e.tickSize || o, p = Z(e.tickCoord) ? e.tickCoord : e.coordinate;
  switch (a) {
    case "top":
      s = c = e.coordinate, d = r + +!l * i, f = d - m * g, h = f - m * u, v = p;
      break;
    case "left":
      f = d = e.coordinate, c = t + +!l * n, s = c - m * g, v = s - m * u, h = p;
      break;
    case "right":
      f = d = e.coordinate, c = t + +l * n, s = c + m * g, v = s + m * u, h = p;
      break;
    default:
      s = c = e.coordinate, d = r + +l * i, f = d + m * g, h = f + m * u, v = p;
      break;
  }
  return {
    line: {
      x1: s,
      y1: f,
      x2: c,
      y2: d
    },
    tick: {
      x: v,
      y: h
    }
  };
}
function Q$(e, t) {
  switch (e) {
    case "left":
      return t ? "start" : "end";
    case "right":
      return t ? "end" : "start";
    default:
      return "middle";
  }
}
function J$(e, t) {
  switch (e) {
    case "left":
    case "right":
      return "middle";
    case "top":
      return t ? "start" : "end";
    default:
      return t ? "end" : "start";
  }
}
function eL(e) {
  var { option: t, tickProps: r, value: n } = e, i, a = ie(r.className, "recharts-cartesian-axis-tick-value");
  if (/* @__PURE__ */ y.isValidElement(t)) i = /* @__PURE__ */ y.cloneElement(t, Ae(Ae({}, r), {}, { className: a }));
  else if (typeof t == "function") i = t(Ae(Ae({}, r), {}, { className: a }));
  else {
    var o = "recharts-cartesian-axis-tick-value";
    typeof t != "boolean" && (o = ie(o, Dl(t))), i = /* @__PURE__ */ y.createElement(Zn, rn({}, r, { className: o }), n);
  }
  return i;
}
function tL(e) {
  var { ticks: t, axisType: r, axisId: n } = e, i = he();
  return xe(() => n == null || r == null ? Dt : (i(F$({
    ticks: t.map((a) => ({
      value: a.value,
      coordinate: a.coordinate,
      offset: a.offset,
      index: a.index
    })),
    axisId: n,
    axisType: r
  })), () => {
    i(K$({
      axisId: n,
      axisType: r
    }));
  }), [
    i,
    t,
    n,
    r
  ]), null;
}
var rL = /* @__PURE__ */ je((e, t) => {
  var { ticks: r = [], tick: n, tickLine: i, stroke: a, tickFormatter: o, unit: l, padding: u, tickTextProps: s, orientation: c, mirror: f, x: d, y: v, width: h, height: m, tickSize: g, tickMargin: p, fontSize: x, letterSpacing: _, getTicksConfig: P, events: A, axisType: O, axisId: j } = e, T = mf(Ae(Ae({}, P), {}, { ticks: r }), x, _), M = me(P), F = lr(n), D = sb(M.textAnchor) ? M.textAnchor : Q$(c, f), L = J$(c, f), $ = {};
  typeof i == "object" && ($ = i);
  var W = Ae(Ae({}, M), {}, { fill: "none" }, $), N = T.map((b) => Ae({ entry: b }, Z$(b, d, v, h, m, c, g, f, p))), U = N.map((b) => {
    var { entry: w, line: E } = b;
    return /* @__PURE__ */ y.createElement(ve, {
      className: "recharts-cartesian-axis-tick",
      key: "tick-".concat(w.value, "-").concat(w.coordinate, "-").concat(w.tickCoord)
    }, i && /* @__PURE__ */ y.createElement("line", rn({}, W, E, { className: ie("recharts-cartesian-axis-tick-line", (0, Gr.default)(i, "className")) })));
  }), K = N.map((b, w) => {
    var E, S, { entry: I, tick: k } = b, R = Ae(Ae({}, Ae(Ae(Ae(Ae({ verticalAnchor: L }, M), {}, {
      textAnchor: D,
      stroke: "none",
      fill: a
    }, k), {}, {
      index: w,
      payload: I,
      visibleTicksCount: T.length,
      tickFormatter: o,
      padding: u
    }, s), {}, { angle: (E = (S = s?.angle) !== null && S !== void 0 ? S : M.angle) !== null && E !== void 0 ? E : 0 })), F);
    return /* @__PURE__ */ y.createElement(ve, rn({
      className: "recharts-cartesian-axis-tick-label",
      key: "tick-label-".concat(I.value, "-").concat(I.coordinate, "-").concat(I.tickCoord)
    }, nn(A, I, w)), n && /* @__PURE__ */ y.createElement(eL, {
      option: n,
      tickProps: R,
      value: "".concat(typeof o == "function" ? o(I.value, w) : I.value).concat(l || "")
    }));
  });
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-axis-ticks recharts-".concat(O, "-ticks") }, /* @__PURE__ */ y.createElement(tL, {
    ticks: T,
    axisId: j,
    axisType: O
  }), K.length > 0 && /* @__PURE__ */ y.createElement(Re, { zIndex: we.label }, /* @__PURE__ */ y.createElement("g", {
    className: "recharts-cartesian-axis-tick-labels recharts-".concat(O, "-tick-labels"),
    ref: t
  }, K)), U.length > 0 && /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-axis-tick-lines recharts-".concat(O, "-tick-lines") }, U));
}), nL = /* @__PURE__ */ je((e, t) => {
  var { axisLine: r, width: n, height: i, className: a, hide: o, ticks: l, axisType: u, axisId: s } = e, c = q$(e, U$), [f, d] = ke(""), [v, h] = ke(""), m = re(null);
  qp(t, () => ({ getCalculatedWidth: () => {
    var p;
    return B$({
      ticks: m.current,
      label: (p = e.labelRef) === null || p === void 0 ? void 0 : p.current,
      labelGapWithTick: 5,
      tickSize: e.tickSize,
      tickMargin: e.tickMargin
    });
  } }));
  var g = ce((p) => {
    if (p) {
      var x = p.getElementsByClassName("recharts-cartesian-axis-tick-value");
      m.current = x;
      var _ = x[0];
      if (_) {
        var P = window.getComputedStyle(_), A = P.fontSize, O = P.letterSpacing;
        (A !== f || O !== v) && (d(A), h(O));
      }
    }
  }, [f, v]);
  return o || n != null && n <= 0 || i != null && i <= 0 ? null : /* @__PURE__ */ y.createElement(Re, { zIndex: e.zIndex }, /* @__PURE__ */ y.createElement(ve, { className: ie("recharts-cartesian-axis", a) }, /* @__PURE__ */ y.createElement(X$, {
    x: e.x,
    y: e.y,
    width: n,
    height: i,
    orientation: e.orientation,
    mirror: e.mirror,
    axisLine: r,
    otherSvgProps: me(e)
  }), /* @__PURE__ */ y.createElement(rL, {
    ref: g,
    axisType: u,
    events: c,
    fontSize: f,
    getTicksConfig: e,
    height: e.height,
    letterSpacing: v,
    mirror: e.mirror,
    orientation: e.orientation,
    padding: e.padding,
    stroke: e.stroke,
    tick: e.tick,
    tickFormatter: e.tickFormatter,
    tickLine: e.tickLine,
    tickMargin: e.tickMargin,
    tickSize: e.tickSize,
    tickTextProps: e.tickTextProps,
    ticks: l,
    unit: e.unit,
    width: e.width,
    x: e.x,
    y: e.y,
    axisId: s
  }), /* @__PURE__ */ y.createElement(uT, {
    x: e.x,
    y: e.y,
    width: e.width,
    height: e.height,
    lowerWidth: e.width,
    upperWidth: e.width
  }, /* @__PURE__ */ y.createElement(mT, {
    label: e.label,
    labelRef: e.labelRef
  }), e.children)));
}), yf = /* @__PURE__ */ y.forwardRef((e, t) => {
  var r = ge(e, or);
  return /* @__PURE__ */ y.createElement(nL, rn({}, r, { ref: t }));
});
yf.displayName = "CartesianAxis";
var iL = [
  "x1",
  "y1",
  "x2",
  "y2",
  "key"
], aL = ["offset"], oL = ["xAxisId", "yAxisId"], lL = ["xAxisId", "yAxisId"];
function cp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Ye(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? cp(Object(r), !0).forEach(function(n) {
      uL(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : cp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function uL(e, t, r) {
  return (t = sL(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function sL(e) {
  var t = cL(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function cL(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Ur() {
  return Ur = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ur.apply(null, arguments);
}
function Io(e, t) {
  if (e == null) return {};
  var r, n, i = fL(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function fL(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var dL = (e) => {
  var { fill: t } = e;
  if (!t || t === "none") return null;
  var { fillOpacity: r, x: n, y: i, width: a, height: o, ry: l } = e;
  return /* @__PURE__ */ y.createElement("rect", {
    x: n,
    y: i,
    ry: l,
    width: a,
    height: o,
    stroke: "none",
    fill: t,
    fillOpacity: r,
    className: "recharts-cartesian-grid-bg"
  });
};
function Fb(e) {
  var { option: t, lineItemProps: r } = e, n;
  if (/* @__PURE__ */ y.isValidElement(t)) n = /* @__PURE__ */ y.cloneElement(t, r);
  else if (typeof t == "function") n = t(r);
  else {
    var i, { x1: a, y1: o, x2: l, y2: u, key: s } = r, c = (i = me(Io(r, iL))) !== null && i !== void 0 ? i : {}, { offset: f } = c, d = Io(c, aL);
    n = /* @__PURE__ */ y.createElement("line", Ur({}, d, {
      x1: a,
      y1: o,
      x2: l,
      y2: u,
      fill: "none",
      key: s
    }));
  }
  return n;
}
function vL(e) {
  var { x: t, width: r, horizontal: n = !0, horizontalPoints: i } = e;
  if (!n || !i || !i.length) return null;
  var { xAxisId: a, yAxisId: o } = e, l = Io(e, oL), u = i.map((s, c) => {
    var f = Ye(Ye({}, l), {}, {
      x1: t,
      y1: s,
      x2: t + r,
      y2: s,
      key: "line-".concat(c),
      index: c
    });
    return /* @__PURE__ */ y.createElement(Fb, {
      key: "line-".concat(c),
      option: n,
      lineItemProps: f
    });
  });
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-grid-horizontal" }, u);
}
function hL(e) {
  var { y: t, height: r, vertical: n = !0, verticalPoints: i } = e;
  if (!n || !i || !i.length) return null;
  var { xAxisId: a, yAxisId: o } = e, l = Io(e, lL), u = i.map((s, c) => {
    var f = Ye(Ye({}, l), {}, {
      x1: s,
      y1: t,
      x2: s,
      y2: t + r,
      key: "line-".concat(c),
      index: c
    });
    return /* @__PURE__ */ y.createElement(Fb, {
      option: n,
      lineItemProps: f,
      key: "line-".concat(c)
    });
  });
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-grid-vertical" }, u);
}
function pL(e) {
  var { horizontalFill: t, fillOpacity: r, x: n, y: i, width: a, height: o, horizontalPoints: l, horizontal: u = !0 } = e;
  if (!u || !t || !t.length || l == null) return null;
  var s = l.map((f) => Math.round(f + i - i)).sort((f, d) => f - d);
  i !== s[0] && s.unshift(0);
  var c = s.map((f, d) => {
    var v = s[d + 1], h = v == null ? i + o - f : v - f;
    if (h <= 0) return null;
    var m = d % t.length;
    return /* @__PURE__ */ y.createElement("rect", {
      key: "react-".concat(d),
      y: f,
      x: n,
      height: h,
      width: a,
      stroke: "none",
      fill: t[m],
      fillOpacity: r,
      className: "recharts-cartesian-grid-bg"
    });
  });
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-gridstripes-horizontal" }, c);
}
function mL(e) {
  var { vertical: t = !0, verticalFill: r, fillOpacity: n, x: i, y: a, width: o, height: l, verticalPoints: u } = e;
  if (!t || !r || !r.length) return null;
  var s = u.map((f) => Math.round(f + i - i)).sort((f, d) => f - d);
  i !== s[0] && s.unshift(0);
  var c = s.map((f, d) => {
    var v = s[d + 1], h = v == null ? i + o - f : v - f;
    if (h <= 0) return null;
    var m = d % r.length;
    return /* @__PURE__ */ y.createElement("rect", {
      key: "react-".concat(d),
      x: f,
      y: a,
      width: h,
      height: l,
      stroke: "none",
      fill: r[m],
      fillOpacity: n,
      className: "recharts-cartesian-grid-bg"
    });
  });
  return /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-gridstripes-vertical" }, c);
}
var yL = (e, t) => {
  var { xAxis: r, width: n, height: i, offset: a } = e;
  return cy(mf(Ye(Ye(Ye({}, or), r), {}, {
    ticks: fy(r, !0),
    viewBox: {
      x: 0,
      y: 0,
      width: n,
      height: i
    }
  })), a.left, a.left + a.width, t);
}, gL = (e, t) => {
  var { yAxis: r, width: n, height: i, offset: a } = e;
  return cy(mf(Ye(Ye(Ye({}, or), r), {}, {
    ticks: fy(r, !0),
    viewBox: {
      x: 0,
      y: 0,
      width: n,
      height: i
    }
  })), a.top, a.top + a.height, t);
}, bL = {
  horizontal: !0,
  vertical: !0,
  horizontalPoints: [],
  verticalPoints: [],
  stroke: "#ccc",
  fill: "none",
  verticalFill: [],
  horizontalFill: [],
  xAxisId: 0,
  yAxisId: 0,
  syncWithTicks: !1,
  zIndex: we.grid
};
function wL(e) {
  var t = qs(), r = Hs(), n = gy(), i = Ye(Ye({}, ge(e, bL)), {}, {
    x: Z(e.x) ? e.x : n.left,
    y: Z(e.y) ? e.y : n.top,
    width: Z(e.width) ? e.width : n.width,
    height: Z(e.height) ? e.height : n.height
  }), { xAxisId: a, yAxisId: o, x: l, y: u, width: s, height: c, syncWithTicks: f, horizontalValues: d, verticalValues: v } = i, h = Ce(), m = G((M) => Zv(M, "xAxis", a, h)), g = G((M) => Zv(M, "yAxis", o, h));
  if (!qt(s) || !qt(c) || !Z(l) || !Z(u)) return null;
  var p = i.verticalCoordinatesGenerator || yL, x = i.horizontalCoordinatesGenerator || gL, { horizontalPoints: _, verticalPoints: P } = i;
  if ((!_ || !_.length) && typeof x == "function") {
    var A = d && d.length, O = x({
      yAxis: g ? Ye(Ye({}, g), {}, { ticks: A ? d : g.ticks }) : void 0,
      width: t ?? s,
      height: r ?? c,
      offset: n
    }, A ? !0 : f);
    Za(Array.isArray(O), "horizontalCoordinatesGenerator should return Array but instead it returned [".concat(typeof O, "]")), Array.isArray(O) && (_ = O);
  }
  if ((!P || !P.length) && typeof p == "function") {
    var j = v && v.length, T = p({
      xAxis: m ? Ye(Ye({}, m), {}, { ticks: j ? v : m.ticks }) : void 0,
      width: t ?? s,
      height: r ?? c,
      offset: n
    }, j ? !0 : f);
    Za(Array.isArray(T), "verticalCoordinatesGenerator should return Array but instead it returned [".concat(typeof T, "]")), Array.isArray(T) && (P = T);
  }
  return /* @__PURE__ */ y.createElement(Re, { zIndex: i.zIndex }, /* @__PURE__ */ y.createElement("g", { className: "recharts-cartesian-grid" }, /* @__PURE__ */ y.createElement(dL, {
    fill: i.fill,
    fillOpacity: i.fillOpacity,
    x: i.x,
    y: i.y,
    width: i.width,
    height: i.height,
    ry: i.ry
  }), /* @__PURE__ */ y.createElement(pL, Ur({}, i, { horizontalPoints: _ })), /* @__PURE__ */ y.createElement(mL, Ur({}, i, { verticalPoints: P })), /* @__PURE__ */ y.createElement(vL, Ur({}, i, {
    offset: n,
    horizontalPoints: _,
    xAxis: m,
    yAxis: g
  })), /* @__PURE__ */ y.createElement(hL, Ur({}, i, {
    offset: n,
    verticalPoints: P,
    xAxis: m,
    yAxis: g
  }))));
}
wL.displayName = "CartesianGrid";
var Kb = Qe({
  name: "errorBars",
  initialState: {},
  reducers: {
    addErrorBar: (e, t) => {
      var { itemId: r, errorBar: n } = t.payload;
      e[r] || (e[r] = []), e[r].push(n);
    },
    replaceErrorBar: (e, t) => {
      var { itemId: r, prev: n, next: i } = t.payload;
      e[r] && (e[r] = e[r].map((a) => a.dataKey === n.dataKey && a.direction === n.direction ? i : a));
    },
    removeErrorBar: (e, t) => {
      var { itemId: r, errorBar: n } = t.payload;
      e[r] && (e[r] = e[r].filter((i) => i.dataKey !== n.dataKey || i.direction !== n.direction));
    }
  }
}), { addErrorBar: QF, replaceErrorBar: JF, removeErrorBar: eK } = Kb.actions, xL = Kb.reducer, _L = ["children"];
function PL(e, t) {
  if (e == null) return {};
  var r, n, i = OL(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function OL(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var AL = /* @__PURE__ */ at({
  data: [],
  xAxisId: "xAxis-0",
  yAxisId: "yAxis-0",
  dataPointFormatter: () => ({
    x: 0,
    y: 0,
    value: 0
  }),
  errorBarOffset: 0
});
function Wb(e) {
  var { children: t } = e, r = PL(e, _L);
  return /* @__PURE__ */ y.createElement(AL.Provider, { value: r }, t);
}
function Ll(e, t) {
  var r, n, i = G((u) => pr(u, e)), a = G((u) => mr(u, t)), o = (r = i?.allowDataOverflow) !== null && r !== void 0 ? r : Te.allowDataOverflow, l = (n = a?.allowDataOverflow) !== null && n !== void 0 ? n : Me.allowDataOverflow;
  return {
    needClip: o || l,
    needClipX: o,
    needClipY: l
  };
}
function gf(e) {
  var { xAxisId: t, yAxisId: r, clipPathId: n } = e, i = $l(), { needClipX: a, needClipY: o, needClip: l } = Ll(t, r);
  if (!l || !i) return null;
  var { x: u, y: s, width: c, height: f } = i;
  return /* @__PURE__ */ y.createElement("clipPath", { id: "clipPath-".concat(n) }, /* @__PURE__ */ y.createElement("rect", {
    x: a ? u : u - c / 2,
    y: o ? s : s - f / 2,
    width: a ? c : c * 2,
    height: o ? f : f * 2
  }));
}
var Ub = (e, t, r, n) => Gt(e, "xAxis", t, n), qb = (e, t, r, n) => Yt(e, "xAxis", t, n), Hb = (e, t, r, n) => Gt(e, "yAxis", r, n), Vb = (e, t, r, n) => Yt(e, "yAxis", r, n), SL = C([
  oe,
  Ub,
  Hb,
  qb,
  Vb
], (e, t, r, n, i) => wt(e, "xAxis") ? Ht(t, n, !1) : Ht(r, i, !1)), EL = (e, t, r, n, i) => i;
function kL(e) {
  return e.type === "line";
}
var jL = C([Gi, EL], (e, t) => e.filter(kL).find((r) => r.id === t)), IL = C([
  oe,
  Ub,
  Hb,
  qb,
  Vb,
  jL,
  SL,
  Fi
], (e, t, r, n, i, a, o, l) => {
  var { chartData: u, dataStartIndex: s, dataEndIndex: c } = l;
  if (!(a == null || t == null || r == null || n == null || i == null || n.length === 0 || i.length === 0 || o == null || e !== "horizontal" && e !== "vertical")) {
    var { dataKey: f, data: d } = a, v;
    if (d != null && d.length > 0 ? v = d : v = u?.slice(s, c + 1), v != null)
      return XL({
        layout: e,
        xAxis: t,
        yAxis: r,
        xAxisTicks: n,
        yAxisTicks: i,
        dataKey: f,
        bandSize: o,
        displayedData: v
      });
  }
});
function Yb(e) {
  var t = lr(e), r = 3, n = 2;
  if (t != null) {
    var { r: i, strokeWidth: a } = t, o = Number(i), l = Number(a);
    return (Number.isNaN(o) || o < 0) && (o = r), (Number.isNaN(l) || l < 0) && (l = n), {
      r: o,
      strokeWidth: l
    };
  }
  return {
    r,
    strokeWidth: n
  };
}
var CL = ["id"], TL = [
  "type",
  "layout",
  "connectNulls",
  "needClip",
  "shape"
], ML = [
  "activeDot",
  "animateNewValues",
  "animationBegin",
  "animationDuration",
  "animationEasing",
  "connectNulls",
  "dot",
  "hide",
  "isAnimationActive",
  "label",
  "legendType",
  "xAxisId",
  "yAxisId",
  "id"
];
function Ni() {
  return Ni = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ni.apply(null, arguments);
}
function fp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Bt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? fp(Object(r), !0).forEach(function(n) {
      DL(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : fp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function DL(e, t, r) {
  return (t = NL(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function NL(e) {
  var t = $L(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function $L(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function bf(e, t) {
  if (e == null) return {};
  var r, n, i = LL(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function LL(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var RL = (e) => {
  var { dataKey: t, name: r, stroke: n, legendType: i, hide: a } = e;
  return [{
    inactive: a,
    dataKey: t,
    type: i,
    color: n,
    value: Xt(r, t),
    payload: e
  }];
}, BL = /* @__PURE__ */ y.memo((e) => {
  var { dataKey: t, data: r, stroke: n, strokeWidth: i, fill: a, name: o, hide: l, unit: u, tooltipType: s, id: c } = e, f = {
    dataDefinedOnItem: r,
    getPosition: Dt,
    settings: {
      stroke: n,
      strokeWidth: i,
      fill: a,
      dataKey: t,
      nameKey: void 0,
      name: Xt(o, t),
      hide: l,
      type: s,
      color: n,
      unit: u,
      graphicalItemId: c
    }
  };
  return /* @__PURE__ */ y.createElement(na, { tooltipEntrySettings: f });
}), Gb = (e, t) => "".concat(t, "px ").concat(e, "px");
function zL(e, t) {
  for (var r = e.length % 2 !== 0 ? [...e, 0] : e, n = [], i = 0; i < t; ++i) n.push(...r);
  return n;
}
var FL = (e, t, r) => {
  var n = r.reduce((d, v) => d + v, 0);
  if (!n) return Gb(t, e);
  for (var i = Math.floor(e / n), a = e % n, o = [], l = 0, u = 0; l < r.length; u += (s = r[l]) !== null && s !== void 0 ? s : 0, ++l) {
    var s, c = r[l];
    if (c != null && u + c > a) {
      o = [...r.slice(0, l), a - u];
      break;
    }
  }
  var f = o.length % 2 === 0 ? [0, t] : [t];
  return [
    ...zL(r, i),
    ...o,
    ...f
  ].map((d) => "".concat(d, "px")).join(", ");
};
function KL(e) {
  var { clipPathId: t, points: r, props: n } = e, { dot: i, dataKey: a, needClip: o } = n, { id: l } = n, u = me(bf(n, CL));
  return /* @__PURE__ */ y.createElement(hf, {
    points: r,
    dot: i,
    className: "recharts-line-dots",
    dotClassName: "recharts-line-dot",
    dataKey: a,
    baseProps: u,
    needClip: o,
    clipPathId: t
  });
}
function WL(e) {
  var { showLabels: t, children: r, points: n } = e, i = Ze(() => n?.map((a) => {
    var o, l, u = {
      x: (o = a.x) !== null && o !== void 0 ? o : 0,
      y: (l = a.y) !== null && l !== void 0 ? l : 0,
      width: 0,
      lowerWidth: 0,
      upperWidth: 0,
      height: 0
    };
    return Bt(Bt({}, u), {}, {
      value: a.value,
      payload: a.payload,
      viewBox: u,
      parentViewBox: void 0,
      fill: void 0
    });
  }), [n]);
  return /* @__PURE__ */ y.createElement(Il, { value: t ? i : void 0 }, r);
}
function dp(e) {
  var { clipPathId: t, pathRef: r, points: n, strokeDasharray: i, props: a } = e, { type: o, layout: l, connectNulls: u, needClip: s, shape: c } = a, f = Bt(Bt({}, Ee(bf(a, TL))), {}, {
    fill: "none",
    className: "recharts-line-curve",
    clipPath: s ? "url(#clipPath-".concat(t, ")") : void 0,
    points: n,
    type: o,
    layout: l,
    connectNulls: u,
    strokeDasharray: i ?? a.strokeDasharray
  });
  return /* @__PURE__ */ y.createElement(y.Fragment, null, n?.length > 1 && /* @__PURE__ */ y.createElement(uf, Ni({
    shapeType: "curve",
    option: c
  }, f, { pathRef: r })), /* @__PURE__ */ y.createElement(KL, {
    points: n,
    clipPathId: t,
    props: a
  }));
}
function UL(e) {
  try {
    return e && e.getTotalLength && e.getTotalLength() || 0;
  } catch {
    return 0;
  }
}
function qL(e) {
  var { clipPathId: t, props: r, pathRef: n, previousPointsRef: i, longestAnimatedLengthRef: a } = e, { points: o, strokeDasharray: l, isAnimationActive: u, animationBegin: s, animationDuration: c, animationEasing: f, animateNewValues: d, width: v, height: h, onAnimationEnd: m, onAnimationStart: g } = r, p = i.current, x = ln(o, "recharts-line-"), _ = re(x), [P, A] = ke(!1), O = !P, j = ce(() => {
    typeof m == "function" && m(), A(!1);
  }, [m]), T = ce(() => {
    typeof g == "function" && g(), A(!0);
  }, [g]), M = UL(n.current), F = re(0);
  _.current !== x && (F.current = a.current, _.current = x);
  var D = F.current;
  return /* @__PURE__ */ y.createElement(WL, {
    points: o,
    showLabels: O
  }, r.children, /* @__PURE__ */ y.createElement(on, {
    animationId: x,
    begin: s,
    duration: c,
    isActive: u,
    easing: f,
    onAnimationEnd: j,
    onAnimationStart: T,
    key: x
  }, (L) => {
    var $ = ue(D, M + D, L), W = Math.min($, M), N;
    if (u ? l ? N = FL(W, M, "".concat(l).split(/[,\s]+/gim).map((b) => parseFloat(b))) : N = Gb(M, W) : N = l == null ? void 0 : String(l), L > 0 && M > 0 && (i.current = o, a.current = Math.max(a.current, W)), p) {
      var U = p.length / o.length, K = L === 1 ? o : o.map((b, w) => {
        var E = Math.floor(w * U);
        if (p[E]) {
          var S = p[E];
          return Bt(Bt({}, b), {}, {
            x: ue(S.x, b.x, L),
            y: ue(S.y, b.y, L)
          });
        }
        return d ? Bt(Bt({}, b), {}, {
          x: ue(v * 2, b.x, L),
          y: ue(h / 2, b.y, L)
        }) : Bt(Bt({}, b), {}, {
          x: b.x,
          y: b.y
        });
      });
      return i.current = K, /* @__PURE__ */ y.createElement(dp, {
        props: r,
        points: K,
        clipPathId: t,
        pathRef: n,
        strokeDasharray: N
      });
    }
    return /* @__PURE__ */ y.createElement(dp, {
      props: r,
      points: o,
      clipPathId: t,
      pathRef: n,
      strokeDasharray: N
    });
  }), /* @__PURE__ */ y.createElement(ra, { label: r.label }));
}
function HL(e) {
  var { clipPathId: t, props: r } = e, n = re(null), i = re(0), a = re(null);
  return /* @__PURE__ */ y.createElement(qL, {
    props: r,
    clipPathId: t,
    previousPointsRef: n,
    longestAnimatedLengthRef: i,
    pathRef: a
  });
}
var VL = (e, t) => {
  var r, n;
  return {
    x: (r = e.x) !== null && r !== void 0 ? r : void 0,
    y: (n = e.y) !== null && n !== void 0 ? n : void 0,
    value: e.value,
    errorVal: se(e.payload, t)
  };
}, YL = class extends V1 {
  render() {
    var { hide: e, dot: t, points: r, className: n, xAxisId: i, yAxisId: a, top: o, left: l, width: u, height: s, id: c, needClip: f, zIndex: d } = this.props;
    if (e) return null;
    var v = ie("recharts-line", n), h = c, { r: m, strokeWidth: g } = Yb(t), p = lf(t), x = m * 2 + g, _ = f ? "url(#clipPath-".concat(p ? "" : "dots-").concat(h, ")") : void 0;
    return /* @__PURE__ */ y.createElement(Re, { zIndex: d }, /* @__PURE__ */ y.createElement(ve, { className: v }, f && /* @__PURE__ */ y.createElement("defs", null, /* @__PURE__ */ y.createElement(gf, {
      clipPathId: h,
      xAxisId: i,
      yAxisId: a
    }), !p && /* @__PURE__ */ y.createElement("clipPath", { id: "clipPath-dots-".concat(h) }, /* @__PURE__ */ y.createElement("rect", {
      x: l - x / 2,
      y: o - x / 2,
      width: u + x,
      height: s + x
    }))), /* @__PURE__ */ y.createElement(Wb, {
      xAxisId: i,
      yAxisId: a,
      data: r,
      dataPointFormatter: VL,
      errorBarOffset: 0
    }, /* @__PURE__ */ y.createElement(HL, {
      props: this.props,
      clipPathId: h
    }))), /* @__PURE__ */ y.createElement(ko, {
      activeDot: this.props.activeDot,
      points: r,
      mainColor: this.props.stroke,
      itemDataKey: this.props.dataKey,
      clipPath: _
    }));
  }
}, Xb = {
  activeDot: !0,
  animateNewValues: !0,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease",
  connectNulls: !1,
  dot: !0,
  fill: "#fff",
  hide: !1,
  isAnimationActive: "auto",
  label: !1,
  legendType: "line",
  stroke: "#3182bd",
  strokeWidth: 1,
  xAxisId: 0,
  yAxisId: 0,
  zIndex: we.line,
  type: "linear"
};
function GL(e) {
  var t = ge(e, Xb), { activeDot: r, animateNewValues: n, animationBegin: i, animationDuration: a, animationEasing: o, connectNulls: l, dot: u, hide: s, isAnimationActive: c, label: f, legendType: d, xAxisId: v, yAxisId: h, id: m } = t, g = bf(t, ML), { needClip: p } = Ll(v, h), x = $l(), _ = Cr(), P = Ce(), A = G((F) => IL(F, v, h, P, m));
  if (_ !== "horizontal" && _ !== "vertical" || A == null || x == null) return null;
  var { height: O, width: j, x: T, y: M } = x;
  return /* @__PURE__ */ y.createElement(YL, Ni({}, g, {
    id: m,
    connectNulls: l,
    dot: u,
    activeDot: r,
    animateNewValues: n,
    animationBegin: i,
    animationDuration: a,
    animationEasing: o,
    isAnimationActive: c,
    hide: s,
    label: f,
    legendType: d,
    xAxisId: v,
    yAxisId: h,
    points: A,
    layout: _,
    height: O,
    width: j,
    left: T,
    top: M,
    needClip: p
  }));
}
function XL(e) {
  var { layout: t, xAxis: r, yAxis: n, xAxisTicks: i, yAxisTicks: a, dataKey: o, bandSize: l, displayedData: u } = e;
  return u.map((s, c) => {
    var f = se(s, o);
    if (t === "horizontal") {
      var d = Xa({
        axis: r,
        ticks: i,
        bandSize: l,
        entry: s,
        index: c
      }), v = pe(f) ? null : n.scale.map(f);
      return {
        x: d,
        y: v ?? null,
        value: f,
        payload: s
      };
    }
    var h = pe(f) ? null : r.scale.map(f), m = Xa({
      axis: n,
      ticks: a,
      bandSize: l,
      entry: s,
      index: c
    });
    return h == null || m == null ? null : {
      x: h,
      y: m,
      value: f,
      payload: s
    };
  }).filter(Boolean);
}
function ZL(e) {
  var t = ge(e, Xb), r = Ce();
  return /* @__PURE__ */ y.createElement(ia, {
    id: t.id,
    type: "line"
  }, (n) => /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(df, { legendPayload: RL(t) }), /* @__PURE__ */ y.createElement(BL, {
    dataKey: t.dataKey,
    data: t.data,
    stroke: t.stroke,
    strokeWidth: t.strokeWidth,
    fill: t.fill,
    name: t.name,
    hide: t.hide,
    unit: t.unit,
    tooltipType: t.tooltipType,
    id: n
  }), /* @__PURE__ */ y.createElement(vf, {
    type: "line",
    id: n,
    data: t.data,
    xAxisId: t.xAxisId,
    yAxisId: t.yAxisId,
    zAxisId: 0,
    dataKey: t.dataKey,
    hide: t.hide,
    isPanorama: r
  }), /* @__PURE__ */ y.createElement(GL, Ni({}, t, { id: n }))));
}
var QL = /* @__PURE__ */ y.memo(ZL, an);
QL.displayName = "Line";
function Qt(e, t) {
  var r, n;
  return (r = (n = e.graphicalItems.cartesianItems.find((i) => i.id === t)) === null || n === void 0 ? void 0 : n.xAxisId) !== null && r !== void 0 ? r : 0;
}
function Jt(e, t) {
  var r, n;
  return (r = (n = e.graphicalItems.cartesianItems.find((i) => i.id === t)) === null || n === void 0 ? void 0 : n.yAxisId) !== null && r !== void 0 ? r : 0;
}
var Zb = (e, t, r) => Gt(e, "xAxis", Qt(e, t), r), Qb = (e, t, r) => Yt(e, "xAxis", Qt(e, t), r), Jb = (e, t, r) => Gt(e, "yAxis", Jt(e, t), r), e1 = (e, t, r) => Yt(e, "yAxis", Jt(e, t), r), JL = C([
  oe,
  Zb,
  Jb,
  Qb,
  e1
], (e, t, r, n, i) => wt(e, "xAxis") ? Ht(t, n, !1) : Ht(r, i, !1)), eR = (e, t) => t, t1 = C([Gi, eR], (e, t) => e.filter((r) => r.type === "area").find((r) => r.id === t)), r1 = (e) => wt(oe(e), "xAxis") ? "yAxis" : "xAxis", tR = (e, t) => r1(e) === "yAxis" ? Jt(e, t) : Qt(e, t), rR = (e, t, r) => wo(e, r1(e), tR(e, t), r), nR = C([t1, rR], (e, t) => {
  var r;
  if (!(e == null || t == null)) {
    var { stackId: n } = e, i = fl(e);
    if (!(n == null || i == null)) {
      var a = (r = t[n]) === null || r === void 0 ? void 0 : r.stackedData, o = a?.find((l) => l.key === i);
      if (o != null)
        return o.map((l) => [l[0], l[1]]);
    }
  }
}), iR = C([
  oe,
  Zb,
  Jb,
  Qb,
  e1,
  nR,
  Ky,
  JL,
  t1,
  SS
], (e, t, r, n, i, a, o, l, u, s) => {
  var { chartData: c, dataStartIndex: f, dataEndIndex: d } = o;
  if (!(u == null || e !== "horizontal" && e !== "vertical" || t == null || r == null || n == null || i == null || n.length === 0 || i.length === 0 || l == null)) {
    var { data: v } = u, h;
    if (v && v.length > 0 ? h = v : h = c?.slice(f, d + 1), h != null)
      return OR({
        layout: e,
        xAxis: t,
        yAxis: r,
        xAxisTicks: n,
        yAxisTicks: i,
        dataStartIndex: f,
        areaSettings: u,
        stackedData: a,
        displayedData: h,
        chartBaseValue: s,
        bandSize: l
      });
  }
}), aR = ["id"], oR = [
  "activeDot",
  "animationBegin",
  "animationDuration",
  "animationEasing",
  "connectNulls",
  "dot",
  "fill",
  "fillOpacity",
  "hide",
  "isAnimationActive",
  "legendType",
  "stroke",
  "xAxisId",
  "yAxisId"
];
function Vr() {
  return Vr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Vr.apply(null, arguments);
}
function n1(e, t) {
  if (e == null) return {};
  var r, n, i = lR(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function lR(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function vp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function An(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? vp(Object(r), !0).forEach(function(n) {
      uR(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : vp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function uR(e, t, r) {
  return (t = sR(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function sR(e) {
  var t = cR(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function cR(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Co(e, t) {
  return e && e !== "none" ? e : t;
}
var fR = (e) => {
  var { dataKey: t, name: r, stroke: n, fill: i, legendType: a, hide: o } = e;
  return [{
    inactive: o,
    dataKey: t,
    type: a,
    color: Co(n, i),
    value: Xt(r, t),
    payload: e
  }];
}, dR = /* @__PURE__ */ y.memo((e) => {
  var { dataKey: t, data: r, stroke: n, strokeWidth: i, fill: a, name: o, hide: l, unit: u, tooltipType: s, id: c } = e, f = {
    dataDefinedOnItem: r,
    getPosition: Dt,
    settings: {
      stroke: n,
      strokeWidth: i,
      fill: a,
      dataKey: t,
      nameKey: void 0,
      name: Xt(o, t),
      hide: l,
      type: s,
      color: Co(n, a),
      unit: u,
      graphicalItemId: c
    }
  };
  return /* @__PURE__ */ y.createElement(na, { tooltipEntrySettings: f });
});
function vR(e) {
  var { clipPathId: t, points: r, props: n } = e, { needClip: i, dot: a, dataKey: o } = n, l = me(n);
  return /* @__PURE__ */ y.createElement(hf, {
    points: r,
    dot: a,
    className: "recharts-area-dots",
    dotClassName: "recharts-area-dot",
    dataKey: o,
    baseProps: l,
    needClip: i,
    clipPathId: t
  });
}
function hR(e) {
  var { showLabels: t, children: r, points: n } = e, i = n.map((a) => {
    var o, l, u = {
      x: (o = a.x) !== null && o !== void 0 ? o : 0,
      y: (l = a.y) !== null && l !== void 0 ? l : 0,
      width: 0,
      lowerWidth: 0,
      upperWidth: 0,
      height: 0
    };
    return An(An({}, u), {}, {
      value: a.value,
      payload: a.payload,
      parentViewBox: void 0,
      viewBox: u,
      fill: void 0
    });
  });
  return /* @__PURE__ */ y.createElement(Il, { value: t ? i : void 0 }, r);
}
function hp(e) {
  var { points: t, baseLine: r, needClip: n, clipPathId: i, props: a } = e, { layout: o, type: l, stroke: u, connectNulls: s, isRange: c } = a, { id: f } = a, d = n1(a, aR), v = me(d), h = Ee(d);
  return /* @__PURE__ */ y.createElement(y.Fragment, null, t?.length > 1 && /* @__PURE__ */ y.createElement(ve, { clipPath: n ? "url(#clipPath-".concat(i, ")") : void 0 }, /* @__PURE__ */ y.createElement(En, Vr({}, h, {
    id: f,
    points: t,
    connectNulls: s,
    type: l,
    baseLine: r,
    layout: o,
    stroke: "none",
    className: "recharts-area-area"
  })), u !== "none" && /* @__PURE__ */ y.createElement(En, Vr({}, v, {
    className: "recharts-area-curve",
    layout: o,
    type: l,
    connectNulls: s,
    fill: "none",
    points: t
  })), u !== "none" && c && Array.isArray(r) && /* @__PURE__ */ y.createElement(En, Vr({}, v, {
    className: "recharts-area-curve",
    layout: o,
    type: l,
    connectNulls: s,
    fill: "none",
    points: r
  }))), /* @__PURE__ */ y.createElement(vR, {
    points: t,
    props: d,
    clipPathId: i
  }));
}
function pR(e) {
  var t, r, { alpha: n, baseLine: i, points: a, strokeWidth: o } = e, l = (t = a[0]) === null || t === void 0 ? void 0 : t.y, u = (r = a[a.length - 1]) === null || r === void 0 ? void 0 : r.y;
  if (!ae(l) || !ae(u)) return null;
  var s = n * Math.abs(l - u), c = Math.max(...a.map((f) => f.x || 0));
  return Z(i) ? c = Math.max(i, c) : i && Array.isArray(i) && i.length && (c = Math.max(...i.map((f) => f.x || 0), c)), Z(c) ? /* @__PURE__ */ y.createElement("rect", {
    x: 0,
    y: l < u ? l : l - s,
    width: c + (o ? parseInt("".concat(o), 10) : 1),
    height: Math.floor(s)
  }) : null;
}
function mR(e) {
  var t, r, { alpha: n, baseLine: i, points: a, strokeWidth: o } = e, l = (t = a[0]) === null || t === void 0 ? void 0 : t.x, u = (r = a[a.length - 1]) === null || r === void 0 ? void 0 : r.x;
  if (!ae(l) || !ae(u)) return null;
  var s = n * Math.abs(l - u), c = Math.max(...a.map((f) => f.y || 0));
  return Z(i) ? c = Math.max(i, c) : i && Array.isArray(i) && i.length && (c = Math.max(...i.map((f) => f.y || 0), c)), Z(c) ? /* @__PURE__ */ y.createElement("rect", {
    x: l < u ? l : l - s,
    y: 0,
    width: s,
    height: Math.floor(c + (o ? parseInt("".concat(o), 10) : 1))
  }) : null;
}
function yR(e) {
  var { alpha: t, layout: r, points: n, baseLine: i, strokeWidth: a } = e;
  return r === "vertical" ? /* @__PURE__ */ y.createElement(pR, {
    alpha: t,
    points: n,
    baseLine: i,
    strokeWidth: a
  }) : /* @__PURE__ */ y.createElement(mR, {
    alpha: t,
    points: n,
    baseLine: i,
    strokeWidth: a
  });
}
function gR(e) {
  var { needClip: t, clipPathId: r, props: n, previousPointsRef: i, previousBaselineRef: a } = e, { points: o, baseLine: l, isAnimationActive: u, animationBegin: s, animationDuration: c, animationEasing: f, onAnimationStart: d, onAnimationEnd: v } = n, h = ln(Ze(() => ({
    points: o,
    baseLine: l
  }), [o, l]), "recharts-area-"), m = Vs(), [g, p] = ke(!1), x = !g, _ = ce(() => {
    typeof v == "function" && v(), p(!1);
  }, [v]), P = ce(() => {
    typeof d == "function" && d(), p(!0);
  }, [d]);
  if (m == null) return null;
  var A = i.current, O = a.current;
  return /* @__PURE__ */ y.createElement(hR, {
    showLabels: x,
    points: o
  }, n.children, /* @__PURE__ */ y.createElement(on, {
    animationId: h,
    begin: s,
    duration: c,
    isActive: u,
    easing: f,
    onAnimationEnd: _,
    onAnimationStart: P,
    key: h
  }, (j) => {
    if (A) {
      var T = A.length / o.length, M = j === 1 ? o : o.map((D, L) => {
        var $ = Math.floor(L * T);
        if (A[$]) {
          var W = A[$];
          return An(An({}, D), {}, {
            x: ue(W.x, D.x, j),
            y: ue(W.y, D.y, j)
          });
        }
        return D;
      }), F;
      return Z(l) ? F = ue(O, l, j) : pe(l) || Ct(l) ? F = ue(O, 0, j) : F = l.map((D, L) => {
        var $ = Math.floor(L * T);
        if (Array.isArray(O) && O[$]) {
          var W = O[$];
          return An(An({}, D), {}, {
            x: ue(W.x, D.x, j),
            y: ue(W.y, D.y, j)
          });
        }
        return D;
      }), j > 0 && (i.current = M, a.current = F), /* @__PURE__ */ y.createElement(hp, {
        points: M,
        baseLine: F,
        needClip: t,
        clipPathId: r,
        props: n
      });
    }
    return j > 0 && (i.current = o, a.current = l), /* @__PURE__ */ y.createElement(ve, null, u && /* @__PURE__ */ y.createElement("defs", null, /* @__PURE__ */ y.createElement("clipPath", { id: "animationClipPath-".concat(r) }, /* @__PURE__ */ y.createElement(yR, {
      alpha: j,
      points: o,
      baseLine: l,
      layout: m,
      strokeWidth: n.strokeWidth
    }))), /* @__PURE__ */ y.createElement(ve, { clipPath: "url(#animationClipPath-".concat(r, ")") }, /* @__PURE__ */ y.createElement(hp, {
      points: o,
      baseLine: l,
      needClip: t,
      clipPathId: r,
      props: n
    })));
  }), /* @__PURE__ */ y.createElement(ra, { label: n.label }));
}
function bR(e) {
  var { needClip: t, clipPathId: r, props: n } = e, i = re(null), a = re();
  return /* @__PURE__ */ y.createElement(gR, {
    needClip: t,
    clipPathId: r,
    props: n,
    previousPointsRef: i,
    previousBaselineRef: a
  });
}
var wR = class extends Wp {
  render() {
    var { hide: e, dot: t, points: r, className: n, top: i, left: a, needClip: o, xAxisId: l, yAxisId: u, width: s, height: c, id: f, baseLine: d, zIndex: v } = this.props;
    if (e) return null;
    var h = ie("recharts-area", n), m = f, { r: g, strokeWidth: p } = Yb(t), x = lf(t), _ = g * 2 + p, P = o ? "url(#clipPath-".concat(x ? "" : "dots-").concat(m, ")") : void 0;
    return /* @__PURE__ */ y.createElement(Re, { zIndex: v }, /* @__PURE__ */ y.createElement(ve, { className: h }, o && /* @__PURE__ */ y.createElement("defs", null, /* @__PURE__ */ y.createElement(gf, {
      clipPathId: m,
      xAxisId: l,
      yAxisId: u
    }), !x && /* @__PURE__ */ y.createElement("clipPath", { id: "clipPath-dots-".concat(m) }, /* @__PURE__ */ y.createElement("rect", {
      x: a - _ / 2,
      y: i - _ / 2,
      width: s + _,
      height: c + _
    }))), /* @__PURE__ */ y.createElement(bR, {
      needClip: o,
      clipPathId: m,
      props: this.props
    })), /* @__PURE__ */ y.createElement(ko, {
      points: r,
      mainColor: Co(this.props.stroke, this.props.fill),
      itemDataKey: this.props.dataKey,
      activeDot: this.props.activeDot,
      clipPath: P
    }), this.props.isRange && Array.isArray(d) && /* @__PURE__ */ y.createElement(ko, {
      points: d,
      mainColor: Co(this.props.stroke, this.props.fill),
      itemDataKey: this.props.dataKey,
      activeDot: this.props.activeDot,
      clipPath: P
    }));
  }
}, xR = {
  activeDot: !0,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease",
  connectNulls: !1,
  dot: !1,
  fill: "#3182bd",
  fillOpacity: 0.6,
  hide: !1,
  isAnimationActive: "auto",
  legendType: "line",
  stroke: "#3182bd",
  strokeWidth: 1,
  type: "linear",
  label: !1,
  xAxisId: 0,
  yAxisId: 0,
  zIndex: we.area
};
function _R(e) {
  var t, { activeDot: r, animationBegin: n, animationDuration: i, animationEasing: a, connectNulls: o, dot: l, fill: u, fillOpacity: s, hide: c, isAnimationActive: f, legendType: d, stroke: v, xAxisId: h, yAxisId: m } = e, g = n1(e, oR), p = Cr(), x = X0(), { needClip: _ } = Ll(h, m), P = Ce(), { points: A, isRange: O, baseLine: j } = (t = G(($) => iR($, e.id, P))) !== null && t !== void 0 ? t : {}, T = $l();
  if (p !== "horizontal" && p !== "vertical" || T == null || x !== "AreaChart" && x !== "ComposedChart") return null;
  var { height: M, width: F, x: D, y: L } = T;
  return !A || !A.length ? null : /* @__PURE__ */ y.createElement(wR, Vr({}, g, {
    activeDot: r,
    animationBegin: n,
    animationDuration: i,
    animationEasing: a,
    baseLine: j,
    connectNulls: o,
    dot: l,
    fill: u,
    fillOpacity: s,
    height: M,
    hide: c,
    layout: p,
    isAnimationActive: f,
    isRange: O,
    legendType: d,
    needClip: _,
    points: A,
    stroke: v,
    width: F,
    left: D,
    top: L,
    xAxisId: h,
    yAxisId: m
  }));
}
var PR = (e, t, r, n, i) => {
  var a = r ?? t;
  if (Z(a)) return a;
  var o = e === "horizontal" ? i : n, l = o.scale.domain();
  if (o.type === "number") {
    var u = Math.max(l[0], l[1]), s = Math.min(l[0], l[1]);
    return a === "dataMin" ? s : a === "dataMax" || u < 0 ? u : Math.max(Math.min(l[0], l[1]), 0);
  }
  return a === "dataMin" ? l[0] : a === "dataMax" ? l[1] : l[0];
};
function OR(e) {
  var { areaSettings: { connectNulls: t, baseValue: r, dataKey: n }, stackedData: i, layout: a, chartBaseValue: o, xAxis: l, yAxis: u, displayedData: s, dataStartIndex: c, xAxisTicks: f, yAxisTicks: d, bandSize: v } = e, h = i && i.length, m = PR(a, o, r, l, u), g = a === "horizontal", p = !1, x = s.map((P, A) => {
    var O, j, T, M;
    if (h) M = i[c + A];
    else {
      var F = se(P, n);
      Array.isArray(F) ? (M = F, p = !0) : M = [m, F];
    }
    var D = (O = (j = M) === null || j === void 0 ? void 0 : j[1]) !== null && O !== void 0 ? O : null, L = D == null || h && !t && se(P, n) == null;
    if (g) {
      var $;
      return {
        x: Xa({
          axis: l,
          ticks: f,
          bandSize: v,
          entry: P,
          index: A
        }),
        y: L ? null : ($ = u.scale.map(D)) !== null && $ !== void 0 ? $ : null,
        value: M,
        payload: P
      };
    }
    return {
      x: L ? null : (T = l.scale.map(D)) !== null && T !== void 0 ? T : null,
      y: Xa({
        axis: u,
        ticks: d,
        bandSize: v,
        entry: P,
        index: A
      }),
      value: M,
      payload: P
    };
  }), _;
  return h || p ? _ = x.map((P) => {
    var A, O = Array.isArray(P.value) ? P.value[0] : null;
    if (g) {
      var j;
      return {
        x: P.x,
        y: O != null && P.y != null && (j = u.scale.map(O)) !== null && j !== void 0 ? j : null,
        payload: P.payload
      };
    }
    return {
      x: O != null && (A = l.scale.map(O)) !== null && A !== void 0 ? A : null,
      y: P.y,
      payload: P.payload
    };
  }) : _ = g ? u.scale.map(m) : l.scale.map(m), {
    points: x,
    baseLine: _ ?? 0,
    isRange: p
  };
}
function AR(e) {
  var t = ge(e, xR), r = Ce();
  return /* @__PURE__ */ y.createElement(ia, {
    id: t.id,
    type: "area"
  }, (n) => /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(df, { legendPayload: fR(t) }), /* @__PURE__ */ y.createElement(dR, {
    dataKey: t.dataKey,
    data: t.data,
    stroke: t.stroke,
    strokeWidth: t.strokeWidth,
    fill: t.fill,
    name: t.name,
    hide: t.hide,
    unit: t.unit,
    tooltipType: t.tooltipType,
    id: n
  }), /* @__PURE__ */ y.createElement(vf, {
    type: "area",
    id: n,
    data: t.data,
    dataKey: t.dataKey,
    xAxisId: t.xAxisId,
    yAxisId: t.yAxisId,
    zAxisId: 0,
    stackId: dy(t.stackId),
    hide: t.hide,
    barSize: void 0,
    baseValue: t.baseValue,
    isPanorama: r,
    connectNulls: t.connectNulls
  }), /* @__PURE__ */ y.createElement(_R, Vr({}, t, { id: n }))));
}
var SR = /* @__PURE__ */ y.memo(AR, an);
SR.displayName = "Area";
var ER = !0, du = "Invariant failed";
function kR(e, t) {
  if (!e) {
    if (ER) throw new Error(du);
    var r = typeof t == "function" ? t() : t, n = r ? "".concat(du, ": ").concat(r) : du;
    throw new Error(n);
  }
}
function os() {
  return os = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, os.apply(null, arguments);
}
function wf(e) {
  return /* @__PURE__ */ y.createElement(uf, os({
    shapeType: "rectangle",
    activeClassName: "recharts-active-bar",
    inActiveClassName: "recharts-inactive-bar"
  }, e));
}
var jR = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
  return (n, i) => {
    if (Z(t)) return t;
    var a = Z(n) || pe(n);
    return a ? t(n, i) : (!a && kR(!1, "minPointSize callback function received a value with type of ".concat(typeof n, ". Currently only numbers or null/undefined are supported.")), r);
  };
}, IR = (e, t, r) => r, CR = (e, t) => t, aa = C([Gi, CR], (e, t) => e.filter((r) => r.type === "bar").find((r) => r.id === t)), TR = C([aa], (e) => e?.maxBarSize), MR = (e, t, r, n) => n, DR = C([
  oe,
  Gi,
  Qt,
  Jt,
  IR
], (e, t, r, n, i) => t.filter((a) => e === "horizontal" ? a.xAxisId === r : a.yAxisId === n).filter((a) => a.isPanorama === i).filter((a) => a.hide === !1).filter((a) => a.type === "bar")), NR = (e, t, r) => {
  var n = oe(e), i = Qt(e, t), a = Jt(e, t);
  if (!(i == null || a == null))
    return n === "horizontal" ? wo(e, "yAxis", a, r) : wo(e, "xAxis", i, r);
}, $R = (e, t) => {
  var r = oe(e), n = Qt(e, t), i = Jt(e, t);
  if (!(n == null || i == null))
    return r === "horizontal" ? Xv(e, "xAxis", n) : Xv(e, "yAxis", i);
}, LR = C([
  DR,
  AS,
  $R
], v$), RR = (e, t, r) => {
  var n, i, a = aa(e, t);
  if (a == null) return 0;
  var o = Qt(e, t), l = Jt(e, t);
  if (o == null || l == null) return 0;
  var u = oe(e), s = Gy(e), { maxBarSize: c } = a, f = pe(c) ? s : c, d, v;
  return u === "horizontal" ? (d = Gt(e, "xAxis", o, r), v = Yt(e, "xAxis", o, r)) : (d = Gt(e, "yAxis", l, r), v = Yt(e, "yAxis", l, r)), (n = (i = Ht(d, v, !0)) !== null && i !== void 0 ? i : f) !== null && n !== void 0 ? n : 0;
}, i1 = (e, t, r) => {
  var n = oe(e), i = Qt(e, t), a = Jt(e, t);
  if (!(i == null || a == null)) {
    var o, l;
    return n === "horizontal" ? (o = Gt(e, "xAxis", i, r), l = Yt(e, "xAxis", i, r)) : (o = Gt(e, "yAxis", a, r), l = Yt(e, "yAxis", a, r)), Ht(o, l);
  }
}, BR = C([
  LR,
  Gy,
  OS,
  Xy,
  RR,
  i1,
  TR
], g$), zR = (e, t, r) => {
  var n = Qt(e, t);
  if (n != null)
    return Gt(e, "xAxis", n, r);
}, FR = (e, t, r) => {
  var n = Jt(e, t);
  if (n != null)
    return Gt(e, "yAxis", n, r);
}, KR = (e, t, r) => {
  var n = Qt(e, t);
  if (n != null)
    return Yt(e, "xAxis", n, r);
}, WR = (e, t, r) => {
  var n = Jt(e, t);
  if (n != null)
    return Yt(e, "yAxis", n, r);
}, UR = C([BR, aa], w$), qR = C([NR, aa], b$), HR = C([
  Ne,
  Ks,
  zR,
  FR,
  KR,
  WR,
  UR,
  oe,
  Ky,
  i1,
  qR,
  aa,
  MR
], (e, t, r, n, i, a, o, l, u, s, c, f, d) => {
  var { chartData: v, dataStartIndex: h, dataEndIndex: m } = u;
  if (!(f == null || o == null || t == null || l !== "horizontal" && l !== "vertical" || r == null || n == null || i == null || a == null || s == null)) {
    var { data: g } = f, p;
    if (g != null && g.length > 0 ? p = g : p = v?.slice(h, m + 1), p != null)
      return w3({
        layout: l,
        barSettings: f,
        pos: o,
        parentViewBox: t,
        bandSize: s,
        xAxis: r,
        yAxis: n,
        xAxisTicks: i,
        yAxisTicks: a,
        stackedData: c,
        displayedData: p,
        offset: e,
        cells: d,
        dataStartIndex: h
      });
  }
}), VR = ["index"];
function ls() {
  return ls = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, ls.apply(null, arguments);
}
function YR(e, t) {
  if (e == null) return {};
  var r, n, i = GR(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function GR(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var a1 = /* @__PURE__ */ at(void 0), XR = (e) => {
  var t = dt(a1);
  if (t != null) return t.stackId;
  if (e != null)
    return dy(e);
}, ZR = (e, t) => "recharts-bar-stack-clip-path-".concat(e, "-").concat(t), QR = (e) => {
  var t = dt(a1);
  if (t != null) {
    var { stackId: r } = t;
    return "url(#".concat(ZR(r, e), ")");
  }
}, o1 = (e) => {
  var { index: t } = e, r = YR(e, VR), n = QR(t);
  return /* @__PURE__ */ y.createElement(ve, ls({
    className: "recharts-bar-stack-layer",
    clipPath: n
  }, r));
}, JR = [
  "onMouseEnter",
  "onMouseLeave",
  "onClick"
], e3 = [
  "value",
  "background",
  "tooltipPosition"
], t3 = ["id"], r3 = [
  "onMouseEnter",
  "onClick",
  "onMouseLeave"
];
function Ir() {
  return Ir = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ir.apply(null, arguments);
}
function pp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Je(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? pp(Object(r), !0).forEach(function(n) {
      n3(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : pp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function n3(e, t, r) {
  return (t = i3(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function i3(e) {
  var t = a3(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function a3(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function To(e, t) {
  if (e == null) return {};
  var r, n, i = o3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function o3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var l3 = (e) => {
  var { dataKey: t, name: r, fill: n, legendType: i, hide: a } = e;
  return [{
    inactive: a,
    dataKey: t,
    type: i,
    color: n,
    value: Xt(r, t),
    payload: e
  }];
}, u3 = /* @__PURE__ */ y.memo((e) => {
  var { dataKey: t, stroke: r, strokeWidth: n, fill: i, name: a, hide: o, unit: l, tooltipType: u, id: s } = e, c = {
    dataDefinedOnItem: void 0,
    getPosition: Dt,
    settings: {
      stroke: r,
      strokeWidth: n,
      fill: i,
      dataKey: t,
      nameKey: void 0,
      name: Xt(a, t),
      hide: o,
      type: u,
      color: i,
      unit: l,
      graphicalItemId: s
    }
  };
  return /* @__PURE__ */ y.createElement(na, { tooltipEntrySettings: c });
});
function s3(e) {
  var t = G(kr), { data: r, dataKey: n, background: i, allOtherBarProps: a } = e, { onMouseEnter: o, onMouseLeave: l, onClick: u } = a, s = To(a, JR), c = sf(o, n, a.id), f = cf(l), d = ff(u, n, a.id);
  if (!i || r == null) return null;
  var v = lr(i);
  return /* @__PURE__ */ y.createElement(Re, { zIndex: x$(i, we.barBackground) }, r.map((h, m) => {
    var { value: g, background: p, tooltipPosition: x } = h, _ = To(h, e3);
    if (!p) return null;
    var P = c(h, m), A = f(h, m), O = d(h, m), j = Je(Je(Je(Je(Je({
      option: i,
      isActive: String(m) === t
    }, _), {}, { fill: "#eee" }, p), v), nn(s, h, m)), {}, {
      onMouseEnter: P,
      onMouseLeave: A,
      onClick: O,
      dataKey: n,
      index: m,
      className: "recharts-bar-background-rectangle"
    });
    return /* @__PURE__ */ y.createElement(wf, Ir({ key: "background-bar-".concat(m) }, j));
  }));
}
function c3(e) {
  var { showLabels: t, children: r, rects: n } = e, i = n?.map((a) => {
    var o = {
      x: a.x,
      y: a.y,
      width: a.width,
      lowerWidth: a.width,
      upperWidth: a.width,
      height: a.height
    };
    return Je(Je({}, o), {}, {
      value: a.value,
      payload: a.payload,
      parentViewBox: a.parentViewBox,
      viewBox: o,
      fill: a.fill
    });
  });
  return /* @__PURE__ */ y.createElement(Il, { value: t ? i : void 0 }, r);
}
function f3(e) {
  var { shape: t, activeBar: r, baseProps: n, entry: i, index: a, dataKey: o } = e, l = G(kr), u = G(Hc), s = r && String(i.originalDataIndex) === l && (u == null || o === u), [c, f] = ke(!1), [d, v] = ke(!1);
  xe(() => {
    var _;
    return s ? (f(!0), _ = requestAnimationFrame(() => {
      v(!0);
    })) : v(!1), () => {
      cancelAnimationFrame(_);
    };
  }, [s]);
  var h = ce(() => {
    s || f(!1);
  }, [s]), m = s && d, g = s || c, p;
  s ? r === !0 ? p = t : p = r : p = t;
  var x = /* @__PURE__ */ y.createElement(wf, Ir({}, n, { name: String(n.name) }, i, {
    isActive: m,
    option: p,
    index: a,
    dataKey: o,
    onTransitionEnd: h
  }));
  return g ? /* @__PURE__ */ y.createElement(Re, { zIndex: we.activeBar }, /* @__PURE__ */ y.createElement(o1, { index: i.originalDataIndex }, x)) : x;
}
function d3(e) {
  var { shape: t, baseProps: r, entry: n, index: i, dataKey: a } = e;
  return /* @__PURE__ */ y.createElement(wf, Ir({}, r, { name: String(r.name) }, n, {
    isActive: !1,
    option: t,
    index: i,
    dataKey: a
  }));
}
function v3(e) {
  var t, { data: r, props: n } = e, i = (t = me(n)) !== null && t !== void 0 ? t : {}, { id: a } = i, o = To(i, t3), { shape: l, dataKey: u, activeBar: s } = n, { onMouseEnter: c, onClick: f, onMouseLeave: d } = n, v = To(n, r3), h = sf(c, u, a), m = cf(d), g = ff(f, u, a);
  return r ? /* @__PURE__ */ y.createElement(y.Fragment, null, r.map((p, x) => /* @__PURE__ */ y.createElement(o1, Ir({
    index: p.originalDataIndex,
    key: "rectangle-".concat(p?.x, "-").concat(p?.y, "-").concat(p?.value, "-").concat(x),
    className: "recharts-bar-rectangle"
  }, nn(v, p, x), {
    onMouseEnter: h(p, x),
    onMouseLeave: m(p, x),
    onClick: g(p, x)
  }), s ? /* @__PURE__ */ y.createElement(f3, {
    shape: l,
    activeBar: s,
    baseProps: o,
    entry: p,
    index: x,
    dataKey: u
  }) : /* @__PURE__ */ y.createElement(d3, {
    shape: l,
    baseProps: o,
    entry: p,
    index: x,
    dataKey: u
  })))) : null;
}
function h3(e) {
  var { props: t, previousRectanglesRef: r } = e, { data: n, layout: i, isAnimationActive: a, animationBegin: o, animationDuration: l, animationEasing: u, onAnimationEnd: s, onAnimationStart: c } = t, f = r.current, d = ln(t, "recharts-bar-"), [v, h] = ke(!1), m = !v, g = ce(() => {
    typeof s == "function" && s(), h(!1);
  }, [s]), p = ce(() => {
    typeof c == "function" && c(), h(!0);
  }, [c]);
  return /* @__PURE__ */ y.createElement(c3, {
    showLabels: m,
    rects: n
  }, /* @__PURE__ */ y.createElement(on, {
    animationId: d,
    begin: o,
    duration: l,
    isActive: a,
    easing: u,
    onAnimationEnd: g,
    onAnimationStart: p,
    key: d
  }, (x) => {
    var _ = x === 1 ? n : n?.map((P, A) => {
      var O = f && f[A];
      if (O) return Je(Je({}, P), {}, {
        x: ue(O.x, P.x, x),
        y: ue(O.y, P.y, x),
        width: ue(O.width, P.width, x),
        height: ue(O.height, P.height, x)
      });
      if (i === "horizontal") {
        var j = ue(0, P.height, x), T = ue(P.stackedBarStart, P.y, x);
        return Je(Je({}, P), {}, {
          y: T,
          height: j
        });
      }
      var M = ue(0, P.width, x), F = ue(P.stackedBarStart, P.x, x);
      return Je(Je({}, P), {}, {
        width: M,
        x: F
      });
    });
    return x > 0 && (r.current = _ ?? null), _ == null ? null : /* @__PURE__ */ y.createElement(ve, null, /* @__PURE__ */ y.createElement(v3, {
      props: t,
      data: _
    }));
  }), /* @__PURE__ */ y.createElement(ra, { label: t.label }), t.children);
}
function p3(e) {
  var t = re(null);
  return /* @__PURE__ */ y.createElement(h3, {
    previousRectanglesRef: t,
    props: e
  });
}
var l1 = 0, m3 = (e, t) => {
  var r = Array.isArray(e.value) ? e.value[1] : e.value;
  return {
    x: e.x,
    y: e.y,
    value: r,
    errorVal: se(e, t)
  };
}, y3 = class extends Wp {
  render() {
    var { hide: e, data: t, dataKey: r, className: n, xAxisId: i, yAxisId: a, needClip: o, background: l, id: u } = this.props;
    if (e || t == null) return null;
    var s = ie("recharts-bar", n), c = u;
    return /* @__PURE__ */ y.createElement(ve, {
      className: s,
      id: u
    }, o && /* @__PURE__ */ y.createElement("defs", null, /* @__PURE__ */ y.createElement(gf, {
      clipPathId: c,
      xAxisId: i,
      yAxisId: a
    })), /* @__PURE__ */ y.createElement(ve, {
      className: "recharts-bar-rectangles",
      clipPath: o ? "url(#clipPath-".concat(c, ")") : void 0
    }, /* @__PURE__ */ y.createElement(s3, {
      data: t,
      dataKey: r,
      background: l,
      allOtherBarProps: this.props
    }), /* @__PURE__ */ y.createElement(p3, this.props)));
  }
}, g3 = {
  activeBar: !1,
  animationBegin: 0,
  animationDuration: 400,
  animationEasing: "ease",
  background: !1,
  hide: !1,
  isAnimationActive: "auto",
  label: !1,
  legendType: "rect",
  minPointSize: l1,
  xAxisId: 0,
  yAxisId: 0,
  zIndex: we.bar
};
function b3(e) {
  var { xAxisId: t, yAxisId: r, hide: n, legendType: i, minPointSize: a, activeBar: o, animationBegin: l, animationDuration: u, animationEasing: s, isAnimationActive: c } = e, { needClip: f } = Ll(t, r), d = Cr(), v = Ce(), h = of(e.children, jl), m = G((x) => HR(x, e.id, v, h));
  if (d !== "vertical" && d !== "horizontal") return null;
  var g, p = m?.[0];
  return p == null || p.height == null || p.width == null ? g = 0 : g = d === "vertical" ? p.height / 2 : p.width / 2, /* @__PURE__ */ y.createElement(Wb, {
    xAxisId: t,
    yAxisId: r,
    data: m,
    dataPointFormatter: m3,
    errorBarOffset: g
  }, /* @__PURE__ */ y.createElement(y3, Ir({}, e, {
    layout: d,
    needClip: f,
    data: m,
    xAxisId: t,
    yAxisId: r,
    hide: n,
    legendType: i,
    minPointSize: a,
    activeBar: o,
    animationBegin: l,
    animationDuration: u,
    animationEasing: s,
    isAnimationActive: c
  })));
}
function w3(e) {
  var { layout: t, barSettings: { dataKey: r, minPointSize: n, hasCustomShape: i }, pos: a, bandSize: o, xAxis: l, yAxis: u, xAxisTicks: s, yAxisTicks: c, stackedData: f, displayedData: d, offset: v, cells: h, parentViewBox: m, dataStartIndex: g } = e, p = t === "horizontal" ? u : l, x = f ? p.scale.domain() : null, _ = gP({ numericAxis: p }), P = p.scale.map(_);
  return d.map((A, O) => {
    var j, T, M, F, D, L;
    if (f) {
      var $ = f[O + g];
      if ($ == null) return null;
      j = vP($, x);
    } else
      j = se(A, r), Array.isArray(j) || (j = [_, j]);
    var W = jR(n, l1)(j[1], O);
    if (t === "horizontal") {
      var N, U = u.scale.map(j[0]), K = u.scale.map(j[1]);
      if (U == null || K == null) return null;
      T = rd({
        axis: l,
        ticks: s,
        bandSize: o,
        offset: a.offset,
        entry: A,
        index: O
      }), M = (N = K ?? U) !== null && N !== void 0 ? N : void 0, F = a.size;
      var b = U - K;
      if (D = Ct(b) ? 0 : b, L = {
        x: T,
        y: v.top,
        width: F,
        height: v.height
      }, Math.abs(W) > 0 && Math.abs(D) < Math.abs(W)) {
        var w = ze(D || W) * (Math.abs(W) - Math.abs(D));
        M -= w, D += w;
      }
    } else {
      var E = l.scale.map(j[0]), S = l.scale.map(j[1]);
      if (E == null || S == null) return null;
      if (T = E, M = rd({
        axis: u,
        ticks: c,
        bandSize: o,
        offset: a.offset,
        entry: A,
        index: O
      }), F = S - E, D = a.size, L = {
        x: v.left,
        y: M,
        width: v.width,
        height: D
      }, Math.abs(W) > 0 && Math.abs(F) < Math.abs(W)) {
        var I = ze(F || W) * (Math.abs(W) - Math.abs(F));
        F += I;
      }
    }
    return T == null || M == null || F == null || D == null || !i && (F === 0 || D === 0) ? null : Je(Je({}, A), {}, {
      stackedBarStart: P,
      x: T,
      y: M,
      width: F,
      height: D,
      value: f ? j : j[1],
      payload: A,
      background: L,
      tooltipPosition: {
        x: T + F / 2,
        y: M + D / 2
      },
      parentViewBox: m,
      originalDataIndex: O
    }, h && h[O] && h[O].props);
  }).filter(Boolean);
}
function x3(e) {
  var t = ge(e, g3), r = XR(t.stackId), n = Ce();
  return /* @__PURE__ */ y.createElement(ia, {
    id: t.id,
    type: "bar"
  }, (i) => /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(df, { legendPayload: l3(t) }), /* @__PURE__ */ y.createElement(u3, {
    dataKey: t.dataKey,
    stroke: t.stroke,
    strokeWidth: t.strokeWidth,
    fill: t.fill,
    name: t.name,
    hide: t.hide,
    unit: t.unit,
    tooltipType: t.tooltipType,
    id: i
  }), /* @__PURE__ */ y.createElement(vf, {
    type: "bar",
    id: i,
    data: void 0,
    xAxisId: t.xAxisId,
    yAxisId: t.yAxisId,
    zAxisId: 0,
    dataKey: t.dataKey,
    stackId: r,
    hide: t.hide,
    barSize: t.barSize,
    minPointSize: t.minPointSize,
    maxBarSize: t.maxBarSize,
    isPanorama: n,
    hasCustomShape: t.shape != null
  }), /* @__PURE__ */ y.createElement(Re, { zIndex: t.zIndex }, /* @__PURE__ */ y.createElement(b3, Ir({}, t, { id: i })))));
}
var _3 = /* @__PURE__ */ y.memo(x3, an);
_3.displayName = "Bar";
var P3 = ["domain", "range"], O3 = ["domain", "range"];
function mp(e, t) {
  if (e == null) return {};
  var r, n, i = A3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function A3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function yp(e, t) {
  return e === t ? !0 : Array.isArray(e) && e.length === 2 && Array.isArray(t) && t.length === 2 ? e[0] === t[0] && e[1] === t[1] : !1;
}
function u1(e, t) {
  if (e === t) return !0;
  var { domain: r, range: n } = e, i = mp(e, P3), { domain: a, range: o } = t, l = mp(t, O3);
  return !yp(r, a) || !yp(n, o) ? !1 : an(i, l);
}
var S3 = ["type"], E3 = [
  "dangerouslySetInnerHTML",
  "ticks",
  "scale"
], k3 = ["id", "scale"];
function us() {
  return us = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, us.apply(null, arguments);
}
function gp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function bp(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? gp(Object(r), !0).forEach(function(n) {
      j3(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : gp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function j3(e, t, r) {
  return (t = I3(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function I3(e) {
  var t = C3(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function C3(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function ss(e, t) {
  if (e == null) return {};
  var r, n, i = T3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function T3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function M3(e) {
  var t = he(), r = re(null), n = Vs(), { type: i } = e, a = ss(e, S3), o = Wn(n, "xAxis", i), l = Ze(() => {
    if (o != null)
      return bp(bp({}, a), {}, { type: o });
  }, [a, o]);
  return Ke(() => {
    l != null && (r.current === null ? t(wN(l)) : r.current !== l && t(xN({
      prev: r.current,
      next: l
    })), r.current = l);
  }, [l, t]), Ke(() => () => {
    r.current && (t(_N(r.current)), r.current = null);
  }, [t]), null;
}
var D3 = (e) => {
  var { xAxisId: t, className: r } = e, n = G(Ks), i = Ce(), a = "xAxis", o = G((p) => O0(p, a, t, i)), l = G((p) => w0(p, t)), u = G((p) => v2(p, t)), s = G((p) => Jg(p, t));
  if (l == null || u == null || s == null) return null;
  var { dangerouslySetInnerHTML: c, ticks: f, scale: d } = e, v = ss(e, E3), { id: h, scale: m } = s, g = ss(s, k3);
  return /* @__PURE__ */ y.createElement(yf, us({}, v, g, {
    x: u.x,
    y: u.y,
    width: l.width,
    height: l.height,
    className: ie("recharts-".concat(a, " ").concat(a), r),
    viewBox: n,
    ticks: o,
    axisType: a,
    axisId: t
  }));
}, N3 = {
  allowDataOverflow: Te.allowDataOverflow,
  allowDecimals: Te.allowDecimals,
  allowDuplicatedCategory: Te.allowDuplicatedCategory,
  angle: Te.angle,
  axisLine: or.axisLine,
  height: Te.height,
  hide: !1,
  includeHidden: Te.includeHidden,
  interval: Te.interval,
  label: !1,
  minTickGap: Te.minTickGap,
  mirror: Te.mirror,
  orientation: Te.orientation,
  padding: Te.padding,
  reversed: Te.reversed,
  scale: Te.scale,
  tick: Te.tick,
  tickCount: Te.tickCount,
  tickLine: or.tickLine,
  tickSize: or.tickSize,
  type: Te.type,
  niceTicks: Te.niceTicks,
  xAxisId: 0
}, $3 = (e) => {
  var t = ge(e, N3);
  return /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(M3, {
    allowDataOverflow: t.allowDataOverflow,
    allowDecimals: t.allowDecimals,
    allowDuplicatedCategory: t.allowDuplicatedCategory,
    angle: t.angle,
    dataKey: t.dataKey,
    domain: t.domain,
    height: t.height,
    hide: t.hide,
    id: t.xAxisId,
    includeHidden: t.includeHidden,
    interval: t.interval,
    minTickGap: t.minTickGap,
    mirror: t.mirror,
    name: t.name,
    orientation: t.orientation,
    padding: t.padding,
    reversed: t.reversed,
    scale: t.scale,
    tick: t.tick,
    tickCount: t.tickCount,
    tickFormatter: t.tickFormatter,
    ticks: t.ticks,
    type: t.type,
    unit: t.unit,
    niceTicks: t.niceTicks
  }), /* @__PURE__ */ y.createElement(D3, t));
}, L3 = /* @__PURE__ */ y.memo($3, u1);
L3.displayName = "XAxis";
var R3 = ["type"], B3 = [
  "dangerouslySetInnerHTML",
  "ticks",
  "scale"
], z3 = ["id", "scale"];
function cs() {
  return cs = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, cs.apply(null, arguments);
}
function wp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function xp(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? wp(Object(r), !0).forEach(function(n) {
      F3(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : wp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function F3(e, t, r) {
  return (t = K3(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function K3(e) {
  var t = W3(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function W3(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function fs(e, t) {
  if (e == null) return {};
  var r, n, i = U3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function U3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function q3(e) {
  var t = he(), r = re(null), n = Vs(), { type: i } = e, a = fs(e, R3), o = Wn(n, "yAxis", i), l = Ze(() => {
    if (o != null)
      return xp(xp({}, a), {}, { type: o });
  }, [o, a]);
  return Ke(() => {
    l != null && (r.current === null ? t(PN(l)) : r.current !== l && t(ON({
      prev: r.current,
      next: l
    })), r.current = l);
  }, [l, t]), Ke(() => () => {
    r.current && (t(AN(r.current)), r.current = null);
  }, [t]), null;
}
function H3(e) {
  var { yAxisId: t, className: r, width: n, label: i } = e, a = re(null), o = re(null), l = G(Ks), u = Ce(), s = he(), c = "yAxis", f = G((O) => x0(O, t)), d = G((O) => p2(O, t)), v = G((O) => O0(O, c, t, u)), h = G((O) => e0(O, t));
  if (Ke(() => {
    if (!(n !== "auto" || !f || Zc(i) || /* @__PURE__ */ lt(i) || h == null)) {
      var O = a.current;
      if (O) {
        var j = O.getCalculatedWidth();
        Math.round(f.width) !== Math.round(j) && s(SN({
          id: t,
          width: j
        }));
      }
    }
  }, [
    v,
    f,
    s,
    i,
    t,
    n,
    h
  ]), f == null || d == null || h == null) return null;
  var { dangerouslySetInnerHTML: m, ticks: g, scale: p } = e, x = fs(e, B3), { id: _, scale: P } = h, A = fs(h, z3);
  return /* @__PURE__ */ y.createElement(yf, cs({}, x, A, {
    ref: a,
    labelRef: o,
    x: d.x,
    y: d.y,
    tickTextProps: n === "auto" ? { width: void 0 } : { width: n },
    width: f.width,
    height: f.height,
    className: ie("recharts-".concat(c, " ").concat(c), r),
    viewBox: l,
    ticks: v,
    axisType: c,
    axisId: t
  }));
}
var V3 = {
  allowDataOverflow: Me.allowDataOverflow,
  allowDecimals: Me.allowDecimals,
  allowDuplicatedCategory: Me.allowDuplicatedCategory,
  angle: Me.angle,
  axisLine: or.axisLine,
  hide: !1,
  includeHidden: Me.includeHidden,
  interval: Me.interval,
  label: !1,
  minTickGap: Me.minTickGap,
  mirror: Me.mirror,
  orientation: Me.orientation,
  padding: Me.padding,
  reversed: Me.reversed,
  scale: Me.scale,
  tick: Me.tick,
  tickCount: Me.tickCount,
  tickLine: or.tickLine,
  tickSize: or.tickSize,
  type: Me.type,
  niceTicks: Me.niceTicks,
  width: Me.width,
  yAxisId: 0
}, Y3 = (e) => {
  var t = ge(e, V3);
  return /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(q3, {
    interval: t.interval,
    id: t.yAxisId,
    scale: t.scale,
    type: t.type,
    domain: t.domain,
    allowDataOverflow: t.allowDataOverflow,
    dataKey: t.dataKey,
    allowDuplicatedCategory: t.allowDuplicatedCategory,
    allowDecimals: t.allowDecimals,
    tickCount: t.tickCount,
    padding: t.padding,
    includeHidden: t.includeHidden,
    reversed: t.reversed,
    ticks: t.ticks,
    width: t.width,
    orientation: t.orientation,
    mirror: t.mirror,
    hide: t.hide,
    unit: t.unit,
    name: t.name,
    angle: t.angle,
    minTickGap: t.minTickGap,
    tick: t.tick,
    tickFormatter: t.tickFormatter,
    niceTicks: t.niceTicks
  }), /* @__PURE__ */ y.createElement(H3, t));
}, G3 = /* @__PURE__ */ y.memo(Y3, u1);
G3.displayName = "YAxis";
var X3 = (e, t) => t, xf = C([
  X3,
  oe,
  qn,
  Fe,
  W0,
  yr,
  OI,
  Ne
], CI);
function Z3(e) {
  return "getBBox" in e.currentTarget && typeof e.currentTarget.getBBox == "function";
}
function _f(e) {
  var t = e.currentTarget.getBoundingClientRect(), r, n;
  if (Z3(e)) {
    var i = e.currentTarget.getBBox();
    r = i.width > 0 ? t.width / i.width : 1, n = i.height > 0 ? t.height / i.height : 1;
  } else {
    var a = e.currentTarget;
    r = a.offsetWidth > 0 ? t.width / a.offsetWidth : 1, n = a.offsetHeight > 0 ? t.height / a.offsetHeight : 1;
  }
  var o = (l, u) => ({
    relativeX: Math.round((l - t.left) / r),
    relativeY: Math.round((u - t.top) / n)
  });
  return "touches" in e ? Array.from(e.touches).map((l) => o(l.clientX, l.clientY)) : o(e.clientX, e.clientY);
}
var s1 = st("mouseClick"), c1 = Ri();
c1.startListening({
  actionCreator: s1,
  effect: (e, t) => {
    var r = e.payload, n = xf(t.getState(), _f(r));
    n?.activeIndex != null && t.dispatch(k2({
      activeIndex: n.activeIndex,
      activeDataKey: void 0,
      activeCoordinate: n.activeCoordinate
    }));
  }
});
var ds = st("mouseMove"), f1 = Ri(), gn = null, Nr = null, vu = null;
f1.startListening({
  actionCreator: ds,
  effect: (e, t) => {
    var r = e.payload, { throttleDelay: n, throttledEvents: i } = t.getState().eventSettings, a = i === "all" || i?.includes("mousemove");
    gn !== null && (cancelAnimationFrame(gn), gn = null), Nr !== null && (typeof n != "number" || !a) && (clearTimeout(Nr), Nr = null), vu = _f(r);
    var o = () => {
      var l = t.getState(), u = Ji(l, l.tooltip.settings.shared);
      if (!vu) {
        gn = null, Nr = null;
        return;
      }
      if (u === "axis") {
        var s = xf(l, vu);
        s?.activeIndex != null ? t.dispatch(M0({
          activeIndex: s.activeIndex,
          activeDataKey: void 0,
          activeCoordinate: s.activeCoordinate
        })) : t.dispatch(T0());
      }
      gn = null, Nr = null;
    };
    if (!a) {
      o();
      return;
    }
    n === "raf" ? gn = requestAnimationFrame(o) : typeof n == "number" && Nr === null && (Nr = setTimeout(o, n));
  }
});
function Q3(e, t) {
  return t instanceof HTMLElement ? "HTMLElement <".concat(t.tagName, ' class="').concat(t.className, '">') : t === window ? "global.window" : e === "children" && typeof t == "object" && t !== null ? "<<CHILDREN>>" : t;
}
var _p = {
  accessibilityLayer: !0,
  barCategoryGap: "10%",
  barGap: 4,
  barSize: void 0,
  className: void 0,
  maxBarSize: void 0,
  stackOffset: "none",
  syncId: void 0,
  syncMethod: "index",
  baseValue: void 0,
  reverseStackOrder: !1
}, d1 = Qe({
  name: "rootProps",
  initialState: _p,
  reducers: { updateOptions: (e, t) => {
    var r;
    e.accessibilityLayer = t.payload.accessibilityLayer, e.barCategoryGap = t.payload.barCategoryGap, e.barGap = (r = t.payload.barGap) !== null && r !== void 0 ? r : _p.barGap, e.barSize = t.payload.barSize, e.maxBarSize = t.payload.maxBarSize, e.stackOffset = t.payload.stackOffset, e.syncId = t.payload.syncId, e.syncMethod = t.payload.syncMethod, e.className = t.payload.className, e.baseValue = t.payload.baseValue, e.reverseStackOrder = t.payload.reverseStackOrder;
  } }
}), J3 = d1.reducer, { updateOptions: eB } = d1.actions, v1 = Qe({
  name: "polarOptions",
  initialState: null,
  reducers: { updatePolarOptions: (e, t) => e === null ? t.payload : (e.startAngle = t.payload.startAngle, e.endAngle = t.payload.endAngle, e.cx = t.payload.cx, e.cy = t.payload.cy, e.innerRadius = t.payload.innerRadius, e.outerRadius = t.payload.outerRadius, e) }
}), { updatePolarOptions: tB } = v1.actions, rB = v1.reducer, h1 = st("keyDown"), p1 = st("focus"), m1 = st("blur"), Rl = Ri(), bn = null, $r = null, Aa = null;
Rl.startListening({
  actionCreator: h1,
  effect: (e, t) => {
    Aa = e.payload, bn !== null && (cancelAnimationFrame(bn), bn = null);
    var { throttleDelay: r, throttledEvents: n } = t.getState().eventSettings, i = n === "all" || n.includes("keydown");
    $r !== null && (typeof r != "number" || !i) && (clearTimeout($r), $r = null);
    var a = () => {
      try {
        var o = t.getState();
        if (o.rootProps.accessibilityLayer === !1) return;
        var { keyboardInteraction: l } = o.tooltip, u = Aa;
        if (u !== "ArrowRight" && u !== "ArrowLeft" && u !== "Enter") return;
        var s = mi(l, en(o), Rn(o), Bn(o)), c = s == null ? -1 : Number(s), f = !Number.isFinite(c) || c < 0, d = yr(o), v = en(o), h = Ji(o, o.tooltip.settings.shared);
        if (u === "Enter") {
          if (f) return;
          var m = Po(o, h, "hover", String(l.index));
          t.dispatch(_o({
            active: !l.active,
            activeIndex: l.index,
            activeCoordinate: m
          }));
          return;
        }
        var g = y2(o) === "left-to-right" ? 1 : -1, p = u === "ArrowRight" ? 1 : -1, x;
        if (f) {
          var _ = Rn(o), P = Bn(o), A = p * g, O = (D) => ({
            active: !1,
            index: String(D),
            dataKey: void 0,
            graphicalItemId: void 0,
            coordinate: void 0
          });
          if (x = -1, A > 0) {
            for (var j = 0; j < v.length; j++) if (mi(O(j), v, _, P) != null) {
              x = j;
              break;
            }
          } else for (var T = v.length - 1; T >= 0; T--) if (mi(O(T), v, _, P) != null) {
            x = T;
            break;
          }
          if (x < 0) return;
        } else {
          x = c + p * g;
          var M = d?.length || v.length;
          if (M === 0 || x >= M || x < 0) return;
        }
        var F = Po(o, h, "hover", String(x));
        t.dispatch(_o({
          active: !0,
          activeIndex: x.toString(),
          activeCoordinate: F
        }));
      } finally {
        bn = null, $r = null;
      }
    };
    if (!i) {
      a();
      return;
    }
    r === "raf" ? bn = requestAnimationFrame(a) : typeof r == "number" && $r === null && (a(), Aa = null, $r = setTimeout(() => {
      Aa ? a() : ($r = null, bn = null);
    }, r));
  }
});
Rl.startListening({
  actionCreator: p1,
  effect: (e, t) => {
    var r = t.getState();
    if (r.rootProps.accessibilityLayer !== !1) {
      var { keyboardInteraction: n } = r.tooltip;
      if (!n.active && n.index == null) {
        var i = "0", a = Po(r, Ji(r, r.tooltip.settings.shared), "hover", String(i));
        t.dispatch(_o({
          active: !0,
          activeIndex: i,
          activeCoordinate: a
        }));
      }
    }
  }
});
Rl.startListening({
  actionCreator: m1,
  effect: (e, t) => {
    var r = t.getState();
    if (r.rootProps.accessibilityLayer !== !1) {
      var { keyboardInteraction: n } = r.tooltip;
      n.active && t.dispatch(_o({
        active: !1,
        activeIndex: n.index,
        activeCoordinate: n.coordinate
      }));
    }
  }
});
function y1(e) {
  e.persist();
  var { currentTarget: t } = e;
  return new Proxy(e, { get: (r, n) => {
    if (n === "currentTarget") return t;
    var i = Reflect.get(r, n);
    return typeof i == "function" ? i.bind(r) : i;
  } });
}
var pt = st("externalEvent"), g1 = Ri(), Sa = /* @__PURE__ */ new Map(), si = /* @__PURE__ */ new Map(), hu = /* @__PURE__ */ new Map();
g1.startListening({
  actionCreator: pt,
  effect: (e, t) => {
    var { handler: r, reactEvent: n } = e.payload;
    if (r != null) {
      var i = n.type, a = y1(n);
      hu.set(i, {
        handler: r,
        reactEvent: a
      });
      var o = Sa.get(i);
      o !== void 0 && (cancelAnimationFrame(o), Sa.delete(i));
      var { throttleDelay: l, throttledEvents: u } = t.getState().eventSettings, s = u, c = s === "all" || s?.includes(i), f = si.get(i);
      f !== void 0 && (typeof l != "number" || !c) && (clearTimeout(f), si.delete(i));
      var d = () => {
        var m = hu.get(i);
        try {
          if (!m) return;
          var { handler: g, reactEvent: p } = m, x = t.getState(), _ = {
            activeCoordinate: sI(x),
            activeDataKey: Hc(x),
            activeIndex: kr(x),
            activeLabel: H0(x),
            activeTooltipIndex: kr(x),
            isTooltipActive: cI(x)
          };
          g && g(_, p);
        } finally {
          Sa.delete(i), si.delete(i), hu.delete(i);
        }
      };
      if (!c) {
        d();
        return;
      }
      if (l === "raf") {
        var v = requestAnimationFrame(d);
        Sa.set(i, v);
      } else if (typeof l == "number") {
        if (!si.has(i)) {
          d();
          var h = setTimeout(d, l);
          si.set(i, h);
        }
      } else d();
    }
  }
});
var nB = C([Xn], (e) => e.tooltipItemPayloads), iB = C([
  nB,
  (e, t) => t,
  (e, t, r) => r
], (e, t, r) => {
  if (t != null) {
    var n = e.find((a) => a.settings.graphicalItemId === r);
    if (n != null) {
      var { getPosition: i } = n;
      if (i != null)
        return i(t);
    }
  }
}), b1 = st("touchMove"), w1 = Ri(), Lr = null, gr = null, Pp = null, ci = null;
w1.startListening({
  actionCreator: b1,
  effect: (e, t) => {
    var r = e.payload;
    if (!(r.touches == null || r.touches.length === 0)) {
      ci = y1(r);
      var { throttleDelay: n, throttledEvents: i } = t.getState().eventSettings, a = i === "all" || i.includes("touchmove");
      Lr !== null && (cancelAnimationFrame(Lr), Lr = null), gr !== null && (typeof n != "number" || !a) && (clearTimeout(gr), gr = null), Pp = Array.from(r.touches).map((l) => _f({
        clientX: l.clientX,
        clientY: l.clientY,
        currentTarget: r.currentTarget
      }));
      var o = () => {
        if (ci != null) {
          var l = t.getState(), u = Ji(l, l.tooltip.settings.shared);
          if (u === "axis") {
            var s, c = (s = Pp) === null || s === void 0 ? void 0 : s[0];
            if (c == null) {
              Lr = null, gr = null;
              return;
            }
            var f = xf(l, c);
            f?.activeIndex != null && t.dispatch(M0({
              activeIndex: f.activeIndex,
              activeDataKey: void 0,
              activeCoordinate: f.activeCoordinate
            }));
          } else if (u === "item") {
            var d, v = ci.touches[0];
            if (document.elementFromPoint == null || v == null) return;
            var h = document.elementFromPoint(v.clientX, v.clientY);
            if (!h || !h.getAttribute) return;
            var m = h.getAttribute(hy), g = (d = h.getAttribute("data-recharts-item-id")) !== null && d !== void 0 ? d : void 0, p = dn(l).find((P) => P.id === g);
            if (m == null || p == null || g == null) return;
            var { dataKey: x } = p, _ = iB(l, m, g);
            t.dispatch(C0({
              activeDataKey: x,
              activeIndex: m,
              activeCoordinate: _,
              activeGraphicalItemId: g
            }));
          }
          Lr = null, gr = null;
        }
      };
      if (!a) {
        o();
        return;
      }
      n === "raf" ? Lr = requestAnimationFrame(o) : typeof n == "number" && gr === null && (o(), ci = null, gr = setTimeout(() => {
        ci ? o() : (gr = null, Lr = null);
      }, n));
    }
  }
});
var Pf = {
  throttleDelay: "raf",
  throttledEvents: [
    "mousemove",
    "touchmove",
    "pointermove",
    "scroll",
    "wheel"
  ]
}, x1 = Qe({
  name: "eventSettings",
  initialState: Pf,
  reducers: { setEventSettings: (e, t) => {
    t.payload.throttleDelay != null && (e.throttleDelay = t.payload.throttleDelay), t.payload.throttledEvents != null && (e.throttledEvents = t.payload.throttledEvents);
  } }
}), { setEventSettings: aB } = x1.actions, oB = x1.reducer, lB = Nm({
  brush: _$,
  cartesianAxis: EN,
  chartData: aC,
  errorBars: xL,
  eventSettings: oB,
  graphicalItems: jD,
  layout: uP,
  legend: hO,
  options: eC,
  polarAxis: fM,
  polarOptions: rB,
  referenceElements: S$,
  renderedTicks: W$,
  rootProps: J3,
  tooltip: j2,
  zIndex: WI
}), uB = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "Chart";
  return D_({
    reducer: lB,
    preloadedState: t,
    middleware: (n) => {
      var i;
      return n({
        serializableCheck: !1,
        immutableCheck: ![
          "commonjs",
          "es6",
          "production"
        ].includes((i = "es6") !== null && i !== void 0 ? i : "")
      }).concat([
        c1.middleware,
        f1.middleware,
        Rl.middleware,
        g1.middleware,
        w1.middleware
      ]);
    },
    enhancers: (n) => {
      var i = n;
      return typeof n == "function" && (i = n()), i.concat(Xm({ type: "raf" }));
    },
    devTools: Fn.devToolsEnabled && {
      serialize: { replacer: Q3 },
      name: "recharts-".concat(r)
    }
  });
};
function _1(e) {
  var { preloadedState: t, children: r, reduxStoreName: n } = e, i = Ce(), a = re(null);
  if (i) return r;
  a.current == null && (a.current = uB(t, n));
  var o = Ns;
  return /* @__PURE__ */ y.createElement(IO, {
    context: o,
    store: a.current
  }, r);
}
function sB(e) {
  var { layout: t, margin: r } = e, n = he(), i = Ce();
  return xe(() => {
    i || (n(aP(t)), n(iP(r)));
  }, [
    n,
    i,
    t,
    r
  ]), null;
}
var P1 = /* @__PURE__ */ Ro(sB, an);
function O1(e) {
  var t = he();
  return xe(() => {
    t(eB(e));
  }, [t, e]), null;
}
var cB = (e) => {
  var t = he();
  return xe(() => {
    t(aB(e));
  }, [t, e]), null;
}, A1 = /* @__PURE__ */ Ro(cB, an);
function Op(e) {
  var { zIndex: t, isPanorama: r } = e, n = re(null), i = he();
  return Ke(() => (n.current && i(FI({
    zIndex: t,
    element: n.current,
    isPanorama: r
  })), () => {
    i(KI({
      zIndex: t,
      isPanorama: r
    }));
  }), [
    i,
    t,
    r
  ]), /* @__PURE__ */ y.createElement("g", {
    tabIndex: -1,
    ref: n,
    className: "recharts-zIndex-layer_".concat(t)
  });
}
function Ap(e) {
  var { children: t, isPanorama: r } = e, n = G(MI);
  if (!n || n.length === 0) return t;
  var i = n.filter((o) => o < 0), a = n.filter((o) => o > 0);
  return /* @__PURE__ */ y.createElement(y.Fragment, null, i.map((o) => /* @__PURE__ */ y.createElement(Op, {
    key: o,
    zIndex: o,
    isPanorama: r
  })), t, a.map((o) => /* @__PURE__ */ y.createElement(Op, {
    key: o,
    zIndex: o,
    isPanorama: r
  })));
}
var fB = ["children"];
function dB(e, t) {
  if (e == null) return {};
  var r, n, i = vB(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function vB(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Mo() {
  return Mo = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Mo.apply(null, arguments);
}
var hB = {
  width: "100%",
  height: "100%",
  display: "block"
}, pB = /* @__PURE__ */ je((e, t) => {
  var r = qs(), n = Hs(), i = Cy();
  if (!qt(r) || !qt(n)) return null;
  var { children: a, otherAttributes: o, title: l, desc: u } = e, s, c;
  return o != null && (typeof o.tabIndex == "number" ? s = o.tabIndex : s = i ? 0 : void 0, typeof o.role == "string" ? c = o.role : c = i ? "application" : void 0), /* @__PURE__ */ y.createElement(xs, Mo({}, o, {
    title: l,
    desc: u,
    role: c,
    tabIndex: s,
    width: r,
    height: n,
    style: hB,
    ref: t
  }), a);
}), mB = (e) => {
  var { children: t } = e, r = G(il);
  if (!r) return null;
  var { width: n, height: i, y: a, x: o } = r;
  return /* @__PURE__ */ y.createElement(xs, {
    width: n,
    height: i,
    x: o,
    y: a
  }, t);
}, Sp = /* @__PURE__ */ je((e, t) => {
  var { children: r } = e, n = dB(e, fB);
  return Ce() ? /* @__PURE__ */ y.createElement(mB, null, /* @__PURE__ */ y.createElement(Ap, { isPanorama: !0 }, r)) : /* @__PURE__ */ y.createElement(pB, Mo({ ref: t }, n), /* @__PURE__ */ y.createElement(Ap, { isPanorama: !1 }, r));
});
function yB() {
  var e = he(), [t, r] = ke(null), n = G(OP);
  return xe(() => {
    if (t != null) {
      var i = t.getBoundingClientRect().width / t.offsetWidth;
      ae(i) && i !== n && e(lP(i));
    }
  }, [
    t,
    e,
    n
  ]), r;
}
function Ep(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function gB(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ep(Object(r), !0).forEach(function(n) {
      bB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Ep(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function bB(e, t, r) {
  return (t = wB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function wB(e) {
  var t = xB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function xB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Ar() {
  return Ar = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ar.apply(null, arguments);
}
var _B = () => (hC(), null);
function Do(e) {
  if (typeof e == "number") return e;
  if (typeof e == "string") {
    var t = parseFloat(e);
    if (!Number.isNaN(t)) return t;
  }
  return 0;
}
var PB = /* @__PURE__ */ je((e, t) => {
  var r, n, i = re(null), [a, o] = ke({
    containerWidth: Do((r = e.style) === null || r === void 0 ? void 0 : r.width),
    containerHeight: Do((n = e.style) === null || n === void 0 ? void 0 : n.height)
  }), l = ce((s, c) => {
    o((f) => {
      var d = Math.round(s), v = Math.round(c);
      return f.containerWidth === d && f.containerHeight === v ? f : {
        containerWidth: d,
        containerHeight: v
      };
    });
  }, []), u = ce((s) => {
    if (typeof t == "function" && t(s), i.current != null && (i.current.disconnect(), i.current = null), s != null && typeof ResizeObserver < "u") {
      var { width: c, height: f } = s.getBoundingClientRect();
      l(c, f);
      var d = (h) => {
        var m = h[0];
        if (m != null) {
          var { width: g, height: p } = m.contentRect;
          l(g, p);
        }
      }, v = new ResizeObserver(d);
      v.observe(s), i.current = v;
    }
  }, [t, l]);
  return xe(() => () => {
    var s = i.current;
    s?.disconnect();
  }, [l]), /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Bi, {
    width: a.containerWidth,
    height: a.containerHeight
  }), /* @__PURE__ */ y.createElement("div", Ar({ ref: u }, e)));
}), OB = /* @__PURE__ */ je((e, t) => {
  var { width: r, height: n } = e, [i, a] = ke({
    containerWidth: Do(r),
    containerHeight: Do(n)
  }), o = ce((u, s) => {
    a((c) => {
      var f = Math.round(u), d = Math.round(s);
      return c.containerWidth === f && c.containerHeight === d ? c : {
        containerWidth: f,
        containerHeight: d
      };
    });
  }, []), l = ce((u) => {
    if (typeof t == "function" && t(u), u != null) {
      var { width: s, height: c } = u.getBoundingClientRect();
      o(s, c);
    }
  }, [t, o]);
  return /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Bi, {
    width: i.containerWidth,
    height: i.containerHeight
  }), /* @__PURE__ */ y.createElement("div", Ar({ ref: l }, e)));
}), AB = /* @__PURE__ */ je((e, t) => {
  var { width: r, height: n } = e;
  return /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Bi, {
    width: r,
    height: n
  }), /* @__PURE__ */ y.createElement("div", Ar({ ref: t }, e)));
}), SB = /* @__PURE__ */ je((e, t) => {
  var { width: r, height: n } = e;
  return typeof r == "string" || typeof n == "string" ? /* @__PURE__ */ y.createElement(OB, Ar({}, e, { ref: t })) : typeof r == "number" && typeof n == "number" ? /* @__PURE__ */ y.createElement(AB, Ar({}, e, {
    width: r,
    height: n,
    ref: t
  })) : /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Bi, {
    width: r,
    height: n
  }), /* @__PURE__ */ y.createElement("div", Ar({ ref: t }, e)));
});
function EB(e) {
  return e ? PB : SB;
}
var kB = /* @__PURE__ */ je((e, t) => {
  var { children: r, className: n, height: i, onClick: a, onContextMenu: o, onDoubleClick: l, onMouseDown: u, onMouseEnter: s, onMouseLeave: c, onMouseMove: f, onMouseUp: d, onTouchEnd: v, onTouchMove: h, onTouchStart: m, style: g, width: p, responsive: x, dispatchTouchEvents: _ = !0 } = e, P = re(null), A = he(), [O, j] = ke(null), [T, M] = ke(null), F = yB(), D = Ws(), L = D?.width > 0 ? D.width : p, $ = D?.height > 0 ? D.height : i, W = ce((V) => {
    F(V), typeof t == "function" && t(V), j(V), M(V), V != null && (P.current = V);
  }, [
    F,
    t,
    j,
    M
  ]), N = ce((V) => {
    A(s1(V)), A(pt({
      handler: a,
      reactEvent: V
    }));
  }, [A, a]), U = ce((V) => {
    A(ds(V)), A(pt({
      handler: s,
      reactEvent: V
    }));
  }, [A, s]), K = ce((V) => {
    A(T0()), A(pt({
      handler: c,
      reactEvent: V
    }));
  }, [A, c]), b = ce((V) => {
    A(ds(V)), A(pt({
      handler: f,
      reactEvent: V
    }));
  }, [A, f]), w = ce(() => {
    A(p1());
  }, [A]), E = ce(() => {
    A(m1());
  }, [A]), S = ce((V) => {
    A(h1(V.key));
  }, [A]), I = ce((V) => {
    A(pt({
      handler: o,
      reactEvent: V
    }));
  }, [A, o]), k = ce((V) => {
    A(pt({
      handler: l,
      reactEvent: V
    }));
  }, [A, l]), R = ce((V) => {
    A(pt({
      handler: u,
      reactEvent: V
    }));
  }, [A, u]), z = ce((V) => {
    A(pt({
      handler: d,
      reactEvent: V
    }));
  }, [A, d]), q = ce((V) => {
    A(pt({
      handler: m,
      reactEvent: V
    }));
  }, [A, m]), X = ce((V) => {
    _ && A(b1(V)), A(pt({
      handler: h,
      reactEvent: V
    }));
  }, [
    A,
    _,
    h
  ]), Y = ce((V) => {
    A(pt({
      handler: v,
      reactEvent: V
    }));
  }, [A, v]), B = EB(x);
  return /* @__PURE__ */ y.createElement(tb.Provider, { value: O }, /* @__PURE__ */ y.createElement(Gp.Provider, { value: T }, /* @__PURE__ */ y.createElement(B, {
    width: L ?? g?.width,
    height: $ ?? g?.height,
    className: ie("recharts-wrapper", n),
    style: gB({
      position: "relative",
      cursor: "default",
      width: L,
      height: $
    }, g),
    onClick: N,
    onContextMenu: I,
    onDoubleClick: k,
    onFocus: w,
    onBlur: E,
    onKeyDown: S,
    onMouseDown: R,
    onMouseEnter: U,
    onMouseLeave: K,
    onMouseMove: b,
    onMouseUp: z,
    onTouchEnd: Y,
    onTouchMove: X,
    onTouchStart: q,
    ref: W
  }, /* @__PURE__ */ y.createElement(_B, null), r)));
}), jB = [
  "width",
  "height",
  "responsive",
  "children",
  "className",
  "style",
  "compact",
  "title",
  "desc"
];
function IB(e, t) {
  if (e == null) return {};
  var r, n, i = CB(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function CB(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var S1 = /* @__PURE__ */ je((e, t) => {
  var { width: r, height: n, responsive: i, children: a, className: o, style: l, compact: u, title: s, desc: c } = e, f = me(IB(e, jB));
  return u ? /* @__PURE__ */ y.createElement(y.Fragment, null, /* @__PURE__ */ y.createElement(Bi, {
    width: r,
    height: n
  }), /* @__PURE__ */ y.createElement(Sp, {
    otherAttributes: f,
    title: s,
    desc: c
  }, a)) : /* @__PURE__ */ y.createElement(kB, {
    className: o,
    style: l,
    width: r,
    height: n,
    responsive: i ?? !1,
    onClick: e.onClick,
    onMouseLeave: e.onMouseLeave,
    onMouseEnter: e.onMouseEnter,
    onMouseMove: e.onMouseMove,
    onMouseDown: e.onMouseDown,
    onMouseUp: e.onMouseUp,
    onContextMenu: e.onContextMenu,
    onDoubleClick: e.onDoubleClick,
    onTouchStart: e.onTouchStart,
    onTouchMove: e.onTouchMove,
    onTouchEnd: e.onTouchEnd
  }, /* @__PURE__ */ y.createElement(Sp, {
    otherAttributes: f,
    title: s,
    desc: c,
    ref: t
  }, /* @__PURE__ */ y.createElement(k$, null, a)));
});
function vs() {
  return vs = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, vs.apply(null, arguments);
}
function kp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function TB(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? kp(Object(r), !0).forEach(function(n) {
      MB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : kp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function MB(e, t, r) {
  return (t = DB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function DB(e) {
  var t = NB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function NB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var $B = {
  top: 5,
  right: 5,
  bottom: 5,
  left: 5
}, LB = TB({
  accessibilityLayer: !0,
  barCategoryGap: "10%",
  barGap: 4,
  layout: "horizontal",
  margin: $B,
  responsive: !1,
  reverseStackOrder: !1,
  stackOffset: "none",
  syncMethod: "index"
}, Pf), Of = /* @__PURE__ */ je(function(t, r) {
  var n, i = ge(t.categoricalChartProps, LB), { chartName: a, defaultTooltipEventType: o, validateTooltipEventTypes: l, tooltipPayloadSearcher: u, categoricalChartProps: s } = t, c = {
    chartName: a,
    defaultTooltipEventType: o,
    validateTooltipEventTypes: l,
    tooltipPayloadSearcher: u,
    eventEmitter: void 0
  };
  return /* @__PURE__ */ y.createElement(_1, {
    preloadedState: { options: c },
    reduxStoreName: (n = s.id) !== null && n !== void 0 ? n : a
  }, /* @__PURE__ */ y.createElement($b, { chartData: s.data }), /* @__PURE__ */ y.createElement(P1, {
    layout: i.layout,
    margin: i.margin
  }), /* @__PURE__ */ y.createElement(A1, {
    throttleDelay: i.throttleDelay,
    throttledEvents: i.throttledEvents
  }), /* @__PURE__ */ y.createElement(O1, {
    baseValue: i.baseValue,
    accessibilityLayer: i.accessibilityLayer,
    barCategoryGap: i.barCategoryGap,
    maxBarSize: i.maxBarSize,
    stackOffset: i.stackOffset,
    barGap: i.barGap,
    barSize: i.barSize,
    syncId: i.syncId,
    syncMethod: i.syncMethod,
    className: i.className,
    reverseStackOrder: i.reverseStackOrder
  }), /* @__PURE__ */ y.createElement(S1, vs({}, i, { ref: r })));
}), RB = ["axis"], tK = /* @__PURE__ */ je((e, t) => /* @__PURE__ */ y.createElement(Of, {
  chartName: "LineChart",
  defaultTooltipEventType: "axis",
  validateTooltipEventTypes: RB,
  tooltipPayloadSearcher: ta,
  categoricalChartProps: e,
  ref: t
})), BB = ["axis", "item"], rK = /* @__PURE__ */ je((e, t) => /* @__PURE__ */ y.createElement(Of, {
  chartName: "BarChart",
  defaultTooltipEventType: "axis",
  validateTooltipEventTypes: BB,
  tooltipPayloadSearcher: ta,
  categoricalChartProps: e,
  ref: t
}));
function zB(e) {
  var t = he();
  return xe(() => {
    t(tB(e));
  }, [t, e]), null;
}
var FB = ["layout"];
function hs() {
  return hs = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, hs.apply(null, arguments);
}
function KB(e, t) {
  if (e == null) return {};
  var r, n, i = WB(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function WB(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function jp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function UB(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? jp(Object(r), !0).forEach(function(n) {
      qB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : jp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function qB(e, t, r) {
  return (t = HB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function HB(e) {
  var t = VB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function VB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var YB = {
  top: 5,
  right: 5,
  bottom: 5,
  left: 5
}, Af = UB({
  accessibilityLayer: !0,
  stackOffset: "none",
  barCategoryGap: "10%",
  barGap: 4,
  margin: YB,
  reverseStackOrder: !1,
  syncMethod: "index",
  layout: "radial",
  responsive: !1,
  cx: "50%",
  cy: "50%",
  innerRadius: 0,
  outerRadius: "80%"
}, Pf), E1 = /* @__PURE__ */ je(function(t, r) {
  var n, i = ge(t.categoricalChartProps, Af), { layout: a } = i, o = KB(i, FB), { chartName: l, defaultTooltipEventType: u, validateTooltipEventTypes: s, tooltipPayloadSearcher: c } = t, f = {
    chartName: l,
    defaultTooltipEventType: u,
    validateTooltipEventTypes: s,
    tooltipPayloadSearcher: c,
    eventEmitter: void 0
  };
  return /* @__PURE__ */ y.createElement(_1, {
    preloadedState: { options: f },
    reduxStoreName: (n = i.id) !== null && n !== void 0 ? n : l
  }, /* @__PURE__ */ y.createElement($b, { chartData: i.data }), /* @__PURE__ */ y.createElement(P1, {
    layout: a,
    margin: i.margin
  }), /* @__PURE__ */ y.createElement(A1, {
    throttleDelay: i.throttleDelay,
    throttledEvents: i.throttledEvents
  }), /* @__PURE__ */ y.createElement(O1, {
    baseValue: void 0,
    accessibilityLayer: i.accessibilityLayer,
    barCategoryGap: i.barCategoryGap,
    maxBarSize: i.maxBarSize,
    stackOffset: i.stackOffset,
    barGap: i.barGap,
    barSize: i.barSize,
    syncId: i.syncId,
    syncMethod: i.syncMethod,
    className: i.className,
    reverseStackOrder: i.reverseStackOrder
  }), /* @__PURE__ */ y.createElement(zB, {
    cx: i.cx,
    cy: i.cy,
    startAngle: i.startAngle,
    endAngle: i.endAngle,
    innerRadius: i.innerRadius,
    outerRadius: i.outerRadius
  }), /* @__PURE__ */ y.createElement(S1, hs({}, o, { ref: r })));
});
function Ip(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Cp(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ip(Object(r), !0).forEach(function(n) {
      GB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Ip(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function GB(e, t, r) {
  return (t = XB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function XB(e) {
  var t = ZB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function ZB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var QB = ["item"], JB = Cp(Cp({}, Af), {}, {
  layout: "centric",
  startAngle: 0,
  endAngle: 360
}), nK = /* @__PURE__ */ je((e, t) => {
  var r = ge(e, JB);
  return /* @__PURE__ */ y.createElement(E1, {
    chartName: "PieChart",
    defaultTooltipEventType: "item",
    validateTooltipEventTypes: QB,
    tooltipPayloadSearcher: ta,
    categoricalChartProps: r,
    ref: t
  });
});
function Tp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Mp(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Tp(Object(r), !0).forEach(function(n) {
      ez(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Tp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function ez(e, t, r) {
  return (t = tz(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function tz(e) {
  var t = rz(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function rz(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var nz = ["axis"], iz = Mp(Mp({}, Af), {}, {
  layout: "centric",
  startAngle: 90,
  endAngle: -270
}), iK = /* @__PURE__ */ je((e, t) => {
  var r = ge(e, iz);
  return /* @__PURE__ */ y.createElement(E1, {
    chartName: "RadarChart",
    defaultTooltipEventType: "axis",
    validateTooltipEventTypes: nz,
    tooltipPayloadSearcher: ta,
    categoricalChartProps: r,
    ref: t
  });
}), az = ["axis"], aK = /* @__PURE__ */ je((e, t) => /* @__PURE__ */ y.createElement(Of, {
  chartName: "AreaChart",
  defaultTooltipEventType: "axis",
  validateTooltipEventTypes: az,
  tooltipPayloadSearcher: ta,
  categoricalChartProps: e,
  ref: t
}));
function oz(e) {
  return e;
}
var Da = 1, pu = 2, ps = 3, Ea = 4, Dp = 1e-6;
function lz(e) {
  return "translate(" + e + ",0)";
}
function uz(e) {
  return "translate(0," + e + ")";
}
function sz(e) {
  return (t) => +e(t);
}
function cz(e, t) {
  return t = Math.max(0, e.bandwidth() - t * 2) / 2, e.round() && (t = Math.round(t)), (r) => +e(r) + t;
}
function fz() {
  return !this.__axis;
}
function k1(e, t) {
  var r = [], n = null, i = null, a = 6, o = 6, l = 3, u = typeof window < "u" && window.devicePixelRatio > 1 ? 0 : 0.5, s = e === Da || e === Ea ? -1 : 1, c = e === Ea || e === pu ? "x" : "y", f = e === Da || e === ps ? lz : uz;
  function d(v) {
    var h = n ?? (t.ticks ? t.ticks.apply(t, r) : t.domain()), m = i ?? (t.tickFormat ? t.tickFormat.apply(t, r) : oz), g = Math.max(a, 0) + l, p = t.range(), x = +p[0] + u, _ = +p[p.length - 1] + u, P = (t.bandwidth ? cz : sz)(t.copy(), u), A = v.selection ? v.selection() : v, O = A.selectAll(".domain").data([null]), j = A.selectAll(".tick").data(h, t).order(), T = j.exit(), M = j.enter().append("g").attr("class", "tick"), F = j.select("line"), D = j.select("text");
    O = O.merge(O.enter().insert("path", ".tick").attr("class", "domain").attr("stroke", "currentColor")), j = j.merge(M), F = F.merge(M.append("line").attr("stroke", "currentColor").attr(c + "2", s * a)), D = D.merge(M.append("text").attr("fill", "currentColor").attr(c, s * g).attr("dy", e === Da ? "0em" : e === ps ? "0.71em" : "0.32em")), v !== A && (O = O.transition(v), j = j.transition(v), F = F.transition(v), D = D.transition(v), T = T.transition(v).attr("opacity", Dp).attr("transform", function(L) {
      return isFinite(L = P(L)) ? f(L + u) : this.getAttribute("transform");
    }), M.attr("opacity", Dp).attr("transform", function(L) {
      var $ = this.parentNode.__axis;
      return f(($ && isFinite($ = $(L)) ? $ : P(L)) + u);
    })), T.remove(), O.attr("d", e === Ea || e === pu ? o ? "M" + s * o + "," + x + "H" + u + "V" + _ + "H" + s * o : "M" + u + "," + x + "V" + _ : o ? "M" + x + "," + s * o + "V" + u + "H" + _ + "V" + s * o : "M" + x + "," + u + "H" + _), j.attr("opacity", 1).attr("transform", function(L) {
      return f(P(L) + u);
    }), F.attr(c + "2", s * a), D.attr(c, s * g).text(m), A.filter(fz).attr("fill", "none").attr("font-size", 10).attr("font-family", "sans-serif").attr("text-anchor", e === pu ? "start" : e === Ea ? "end" : "middle"), A.each(function() {
      this.__axis = P;
    });
  }
  return d.scale = function(v) {
    return arguments.length ? (t = v, d) : t;
  }, d.ticks = function() {
    return r = Array.from(arguments), d;
  }, d.tickArguments = function(v) {
    return arguments.length ? (r = v == null ? [] : Array.from(v), d) : r.slice();
  }, d.tickValues = function(v) {
    return arguments.length ? (n = v == null ? null : Array.from(v), d) : n && n.slice();
  }, d.tickFormat = function(v) {
    return arguments.length ? (i = v, d) : i;
  }, d.tickSize = function(v) {
    return arguments.length ? (a = o = +v, d) : a;
  }, d.tickSizeInner = function(v) {
    return arguments.length ? (a = +v, d) : a;
  }, d.tickSizeOuter = function(v) {
    return arguments.length ? (o = +v, d) : o;
  }, d.tickPadding = function(v) {
    return arguments.length ? (l = +v, d) : l;
  }, d.offset = function(v) {
    return arguments.length ? (u = +v, d) : u;
  }, d;
}
function oK(e) {
  return k1(Da, e);
}
function lK(e) {
  return k1(ps, e);
}
var dz = "http://www.w3.org/1999/xhtml", Np = {
  svg: "http://www.w3.org/2000/svg",
  xhtml: dz,
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};
function j1(e) {
  var t = e += "", r = t.indexOf(":");
  return r >= 0 && (t = e.slice(0, r)) !== "xmlns" && (e = e.slice(r + 1)), Np.hasOwnProperty(t) ? {
    space: Np[t],
    local: e
  } : e;
}
function vz(e) {
  return function() {
    var t = this.ownerDocument, r = this.namespaceURI;
    return r === "http://www.w3.org/1999/xhtml" && t.documentElement.namespaceURI === "http://www.w3.org/1999/xhtml" ? t.createElement(e) : t.createElementNS(r, e);
  };
}
function hz(e) {
  return function() {
    return this.ownerDocument.createElementNS(e.space, e.local);
  };
}
function I1(e) {
  var t = j1(e);
  return (t.local ? hz : vz)(t);
}
function pz() {
}
function C1(e) {
  return e == null ? pz : function() {
    return this.querySelector(e);
  };
}
function mz(e) {
  typeof e != "function" && (e = C1(e));
  for (var t = this._groups, r = t.length, n = new Array(r), i = 0; i < r; ++i) for (var a = t[i], o = a.length, l = n[i] = new Array(o), u, s, c = 0; c < o; ++c) (u = a[c]) && (s = e.call(u, u.__data__, c, a)) && ("__data__" in u && (s.__data__ = u.__data__), l[c] = s);
  return new ft(n, this._parents);
}
function yz(e) {
  return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function gz() {
  return [];
}
function bz(e) {
  return e == null ? gz : function() {
    return this.querySelectorAll(e);
  };
}
function wz(e) {
  return function() {
    return yz(e.apply(this, arguments));
  };
}
function xz(e) {
  typeof e == "function" ? e = wz(e) : e = bz(e);
  for (var t = this._groups, r = t.length, n = [], i = [], a = 0; a < r; ++a) for (var o = t[a], l = o.length, u, s = 0; s < l; ++s) (u = o[s]) && (n.push(e.call(u, u.__data__, s, o)), i.push(u));
  return new ft(n, i);
}
function _z(e) {
  return function() {
    return this.matches(e);
  };
}
function T1(e) {
  return function(t) {
    return t.matches(e);
  };
}
var Pz = Array.prototype.find;
function Oz(e) {
  return function() {
    return Pz.call(this.children, e);
  };
}
function Az() {
  return this.firstElementChild;
}
function Sz(e) {
  return this.select(e == null ? Az : Oz(typeof e == "function" ? e : T1(e)));
}
var Ez = Array.prototype.filter;
function kz() {
  return Array.from(this.children);
}
function jz(e) {
  return function() {
    return Ez.call(this.children, e);
  };
}
function Iz(e) {
  return this.selectAll(e == null ? kz : jz(typeof e == "function" ? e : T1(e)));
}
function Cz(e) {
  typeof e != "function" && (e = _z(e));
  for (var t = this._groups, r = t.length, n = new Array(r), i = 0; i < r; ++i) for (var a = t[i], o = a.length, l = n[i] = [], u, s = 0; s < o; ++s) (u = a[s]) && e.call(u, u.__data__, s, a) && l.push(u);
  return new ft(n, this._parents);
}
function M1(e) {
  return new Array(e.length);
}
function Tz() {
  return new ft(this._enter || this._groups.map(M1), this._parents);
}
function No(e, t) {
  this.ownerDocument = e.ownerDocument, this.namespaceURI = e.namespaceURI, this._next = null, this._parent = e, this.__data__ = t;
}
No.prototype = {
  constructor: No,
  appendChild: function(e) {
    return this._parent.insertBefore(e, this._next);
  },
  insertBefore: function(e, t) {
    return this._parent.insertBefore(e, t);
  },
  querySelector: function(e) {
    return this._parent.querySelector(e);
  },
  querySelectorAll: function(e) {
    return this._parent.querySelectorAll(e);
  }
};
function Mz(e) {
  return function() {
    return e;
  };
}
function Dz(e, t, r, n, i, a) {
  for (var o = 0, l, u = t.length, s = a.length; o < s; ++o) (l = t[o]) ? (l.__data__ = a[o], n[o] = l) : r[o] = new No(e, a[o]);
  for (; o < u; ++o) (l = t[o]) && (i[o] = l);
}
function Nz(e, t, r, n, i, a, o) {
  var l, u, s = /* @__PURE__ */ new Map(), c = t.length, f = a.length, d = new Array(c), v;
  for (l = 0; l < c; ++l) (u = t[l]) && (d[l] = v = o.call(u, u.__data__, l, t) + "", s.has(v) ? i[l] = u : s.set(v, u));
  for (l = 0; l < f; ++l)
    v = o.call(e, a[l], l, a) + "", (u = s.get(v)) ? (n[l] = u, u.__data__ = a[l], s.delete(v)) : r[l] = new No(e, a[l]);
  for (l = 0; l < c; ++l) (u = t[l]) && s.get(d[l]) === u && (i[l] = u);
}
function $z(e) {
  return e.__data__;
}
function Lz(e, t) {
  if (!arguments.length) return Array.from(this, $z);
  var r = t ? Nz : Dz, n = this._parents, i = this._groups;
  typeof e != "function" && (e = Mz(e));
  for (var a = i.length, o = new Array(a), l = new Array(a), u = new Array(a), s = 0; s < a; ++s) {
    var c = n[s], f = i[s], d = f.length, v = Rz(e.call(c, c && c.__data__, s, n)), h = v.length, m = l[s] = new Array(h), g = o[s] = new Array(h);
    r(c, f, m, g, u[s] = new Array(d), v, t);
    for (var p = 0, x = 0, _, P; p < h; ++p) if (_ = m[p]) {
      for (p >= x && (x = p + 1); !(P = g[x]) && ++x < h; ) ;
      _._next = P || null;
    }
  }
  return o = new ft(o, n), o._enter = l, o._exit = u, o;
}
function Rz(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function Bz() {
  return new ft(this._exit || this._groups.map(M1), this._parents);
}
function zz(e, t, r) {
  var n = this.enter(), i = this, a = this.exit();
  return typeof e == "function" ? (n = e(n), n && (n = n.selection())) : n = n.append(e + ""), t != null && (i = t(i), i && (i = i.selection())), r == null ? a.remove() : r(a), n && i ? n.merge(i).order() : i;
}
function Fz(e) {
  for (var t = e.selection ? e.selection() : e, r = this._groups, n = t._groups, i = r.length, a = n.length, o = Math.min(i, a), l = new Array(i), u = 0; u < o; ++u) for (var s = r[u], c = n[u], f = s.length, d = l[u] = new Array(f), v, h = 0; h < f; ++h) (v = s[h] || c[h]) && (d[h] = v);
  for (; u < i; ++u) l[u] = r[u];
  return new ft(l, this._parents);
}
function Kz() {
  for (var e = this._groups, t = -1, r = e.length; ++t < r; ) for (var n = e[t], i = n.length - 1, a = n[i], o; --i >= 0; ) (o = n[i]) && (a && o.compareDocumentPosition(a) ^ 4 && a.parentNode.insertBefore(o, a), a = o);
  return this;
}
function Wz(e) {
  e || (e = Uz);
  function t(f, d) {
    return f && d ? e(f.__data__, d.__data__) : !f - !d;
  }
  for (var r = this._groups, n = r.length, i = new Array(n), a = 0; a < n; ++a) {
    for (var o = r[a], l = o.length, u = i[a] = new Array(l), s, c = 0; c < l; ++c) (s = o[c]) && (u[c] = s);
    u.sort(t);
  }
  return new ft(i, this._parents).order();
}
function Uz(e, t) {
  return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function qz() {
  var e = arguments[0];
  return arguments[0] = this, e.apply(null, arguments), this;
}
function Hz() {
  return Array.from(this);
}
function Vz() {
  for (var e = this._groups, t = 0, r = e.length; t < r; ++t) for (var n = e[t], i = 0, a = n.length; i < a; ++i) {
    var o = n[i];
    if (o) return o;
  }
  return null;
}
function Yz() {
  let e = 0;
  for (const t of this) ++e;
  return e;
}
function Gz() {
  return !this.node();
}
function Xz(e) {
  for (var t = this._groups, r = 0, n = t.length; r < n; ++r) for (var i = t[r], a = 0, o = i.length, l; a < o; ++a) (l = i[a]) && e.call(l, l.__data__, a, i);
  return this;
}
function Zz(e) {
  return function() {
    this.removeAttribute(e);
  };
}
function Qz(e) {
  return function() {
    this.removeAttributeNS(e.space, e.local);
  };
}
function Jz(e, t) {
  return function() {
    this.setAttribute(e, t);
  };
}
function e5(e, t) {
  return function() {
    this.setAttributeNS(e.space, e.local, t);
  };
}
function t5(e, t) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? this.removeAttribute(e) : this.setAttribute(e, r);
  };
}
function r5(e, t) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, r);
  };
}
function n5(e, t) {
  var r = j1(e);
  if (arguments.length < 2) {
    var n = this.node();
    return r.local ? n.getAttributeNS(r.space, r.local) : n.getAttribute(r);
  }
  return this.each((t == null ? r.local ? Qz : Zz : typeof t == "function" ? r.local ? r5 : t5 : r.local ? e5 : Jz)(r, t));
}
function D1(e) {
  return e.ownerDocument && e.ownerDocument.defaultView || e.document && e || e.defaultView;
}
function i5(e) {
  return function() {
    this.style.removeProperty(e);
  };
}
function a5(e, t, r) {
  return function() {
    this.style.setProperty(e, t, r);
  };
}
function o5(e, t, r) {
  return function() {
    var n = t.apply(this, arguments);
    n == null ? this.style.removeProperty(e) : this.style.setProperty(e, n, r);
  };
}
function l5(e, t, r) {
  return arguments.length > 1 ? this.each((t == null ? i5 : typeof t == "function" ? o5 : a5)(e, t, r ?? "")) : u5(this.node(), e);
}
function u5(e, t) {
  return e.style.getPropertyValue(t) || D1(e).getComputedStyle(e, null).getPropertyValue(t);
}
function s5(e) {
  return function() {
    delete this[e];
  };
}
function c5(e, t) {
  return function() {
    this[e] = t;
  };
}
function f5(e, t) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? delete this[e] : this[e] = r;
  };
}
function d5(e, t) {
  return arguments.length > 1 ? this.each((t == null ? s5 : typeof t == "function" ? f5 : c5)(e, t)) : this.node()[e];
}
function N1(e) {
  return e.trim().split(/^|\s+/);
}
function Sf(e) {
  return e.classList || new $1(e);
}
function $1(e) {
  this._node = e, this._names = N1(e.getAttribute("class") || "");
}
$1.prototype = {
  add: function(e) {
    this._names.indexOf(e) < 0 && (this._names.push(e), this._node.setAttribute("class", this._names.join(" ")));
  },
  remove: function(e) {
    var t = this._names.indexOf(e);
    t >= 0 && (this._names.splice(t, 1), this._node.setAttribute("class", this._names.join(" ")));
  },
  contains: function(e) {
    return this._names.indexOf(e) >= 0;
  }
};
function L1(e, t) {
  for (var r = Sf(e), n = -1, i = t.length; ++n < i; ) r.add(t[n]);
}
function R1(e, t) {
  for (var r = Sf(e), n = -1, i = t.length; ++n < i; ) r.remove(t[n]);
}
function v5(e) {
  return function() {
    L1(this, e);
  };
}
function h5(e) {
  return function() {
    R1(this, e);
  };
}
function p5(e, t) {
  return function() {
    (t.apply(this, arguments) ? L1 : R1)(this, e);
  };
}
function m5(e, t) {
  var r = N1(e + "");
  if (arguments.length < 2) {
    for (var n = Sf(this.node()), i = -1, a = r.length; ++i < a; ) if (!n.contains(r[i])) return !1;
    return !0;
  }
  return this.each((typeof t == "function" ? p5 : t ? v5 : h5)(r, t));
}
function y5() {
  this.textContent = "";
}
function g5(e) {
  return function() {
    this.textContent = e;
  };
}
function b5(e) {
  return function() {
    var t = e.apply(this, arguments);
    this.textContent = t ?? "";
  };
}
function w5(e) {
  return arguments.length ? this.each(e == null ? y5 : (typeof e == "function" ? b5 : g5)(e)) : this.node().textContent;
}
function x5() {
  this.innerHTML = "";
}
function _5(e) {
  return function() {
    this.innerHTML = e;
  };
}
function P5(e) {
  return function() {
    var t = e.apply(this, arguments);
    this.innerHTML = t ?? "";
  };
}
function O5(e) {
  return arguments.length ? this.each(e == null ? x5 : (typeof e == "function" ? P5 : _5)(e)) : this.node().innerHTML;
}
function A5() {
  this.nextSibling && this.parentNode.appendChild(this);
}
function S5() {
  return this.each(A5);
}
function E5() {
  this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function k5() {
  return this.each(E5);
}
function j5(e) {
  var t = typeof e == "function" ? e : I1(e);
  return this.select(function() {
    return this.appendChild(t.apply(this, arguments));
  });
}
function I5() {
  return null;
}
function C5(e, t) {
  var r = typeof e == "function" ? e : I1(e), n = t == null ? I5 : typeof t == "function" ? t : C1(t);
  return this.select(function() {
    return this.insertBefore(r.apply(this, arguments), n.apply(this, arguments) || null);
  });
}
function T5() {
  var e = this.parentNode;
  e && e.removeChild(this);
}
function M5() {
  return this.each(T5);
}
function D5() {
  var e = this.cloneNode(!1), t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function N5() {
  var e = this.cloneNode(!0), t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function $5(e) {
  return this.select(e ? N5 : D5);
}
function L5(e) {
  return arguments.length ? this.property("__data__", e) : this.node().__data__;
}
function R5(e) {
  return function(t) {
    e.call(this, t, this.__data__);
  };
}
function B5(e) {
  return e.trim().split(/^|\s+/).map(function(t) {
    var r = "", n = t.indexOf(".");
    return n >= 0 && (r = t.slice(n + 1), t = t.slice(0, n)), {
      type: t,
      name: r
    };
  });
}
function z5(e) {
  return function() {
    var t = this.__on;
    if (t) {
      for (var r = 0, n = -1, i = t.length, a; r < i; ++r) a = t[r], (!e.type || a.type === e.type) && a.name === e.name ? this.removeEventListener(a.type, a.listener, a.options) : t[++n] = a;
      ++n ? t.length = n : delete this.__on;
    }
  };
}
function F5(e, t, r) {
  return function() {
    var n = this.__on, i, a = R5(t);
    if (n) {
      for (var o = 0, l = n.length; o < l; ++o) if ((i = n[o]).type === e.type && i.name === e.name) {
        this.removeEventListener(i.type, i.listener, i.options), this.addEventListener(i.type, i.listener = a, i.options = r), i.value = t;
        return;
      }
    }
    this.addEventListener(e.type, a, r), i = {
      type: e.type,
      name: e.name,
      value: t,
      listener: a,
      options: r
    }, n ? n.push(i) : this.__on = [i];
  };
}
function K5(e, t, r) {
  var n = B5(e + ""), i, a = n.length, o;
  if (arguments.length < 2) {
    var l = this.node().__on;
    if (l) {
      for (var u = 0, s = l.length, c; u < s; ++u) for (i = 0, c = l[u]; i < a; ++i) if ((o = n[i]).type === c.type && o.name === c.name) return c.value;
    }
    return;
  }
  for (l = t ? F5 : z5, i = 0; i < a; ++i) this.each(l(n[i], t, r));
  return this;
}
function B1(e, t, r) {
  var n = D1(e), i = n.CustomEvent;
  typeof i == "function" ? i = new i(t, r) : (i = n.document.createEvent("Event"), r ? (i.initEvent(t, r.bubbles, r.cancelable), i.detail = r.detail) : i.initEvent(t, !1, !1)), e.dispatchEvent(i);
}
function W5(e, t) {
  return function() {
    return B1(this, e, t);
  };
}
function U5(e, t) {
  return function() {
    return B1(this, e, t.apply(this, arguments));
  };
}
function q5(e, t) {
  return this.each((typeof t == "function" ? U5 : W5)(e, t));
}
function* H5() {
  for (var e = this._groups, t = 0, r = e.length; t < r; ++t) for (var n = e[t], i = 0, a = n.length, o; i < a; ++i) (o = n[i]) && (yield o);
}
var z1 = [null];
function ft(e, t) {
  this._groups = e, this._parents = t;
}
function V5() {
  return new ft([[document.documentElement]], z1);
}
function Y5() {
  return this;
}
ft.prototype = V5.prototype = {
  constructor: ft,
  select: mz,
  selectAll: xz,
  selectChild: Sz,
  selectChildren: Iz,
  filter: Cz,
  data: Lz,
  enter: Tz,
  exit: Bz,
  join: zz,
  merge: Fz,
  selection: Y5,
  order: Kz,
  sort: Wz,
  call: qz,
  nodes: Hz,
  node: Vz,
  size: Yz,
  empty: Gz,
  each: Xz,
  attr: n5,
  style: l5,
  property: d5,
  classed: m5,
  text: w5,
  html: O5,
  raise: S5,
  lower: k5,
  append: j5,
  insert: C5,
  remove: M5,
  clone: $5,
  datum: L5,
  on: K5,
  dispatch: q5,
  [Symbol.iterator]: H5
};
function uK(e) {
  return typeof e == "string" ? new ft([[document.querySelector(e)]], [document.documentElement]) : new ft([[e]], z1);
}
function G5(e) {
  var t = 0, r = e.children, n = r && r.length;
  if (!n) t = 1;
  else for (; --n >= 0; ) t += r[n].value;
  e.value = t;
}
function X5() {
  return this.eachAfter(G5);
}
function Z5(e, t) {
  let r = -1;
  for (const n of this) e.call(t, n, ++r, this);
  return this;
}
function Q5(e, t) {
  for (var r = this, n = [r], i, a, o = -1; r = n.pop(); )
    if (e.call(t, r, ++o, this), i = r.children) for (a = i.length - 1; a >= 0; --a) n.push(i[a]);
  return this;
}
function J5(e, t) {
  for (var r = this, n = [r], i = [], a, o, l, u = -1; r = n.pop(); )
    if (i.push(r), a = r.children) for (o = 0, l = a.length; o < l; ++o) n.push(a[o]);
  for (; r = i.pop(); ) e.call(t, r, ++u, this);
  return this;
}
function e4(e, t) {
  let r = -1;
  for (const n of this) if (e.call(t, n, ++r, this)) return n;
}
function t4(e) {
  return this.eachAfter(function(t) {
    for (var r = +e(t.data) || 0, n = t.children, i = n && n.length; --i >= 0; ) r += n[i].value;
    t.value = r;
  });
}
function r4(e) {
  return this.eachBefore(function(t) {
    t.children && t.children.sort(e);
  });
}
function n4(e) {
  for (var t = this, r = i4(t, e), n = [t]; t !== r; )
    t = t.parent, n.push(t);
  for (var i = n.length; e !== r; )
    n.splice(i, 0, e), e = e.parent;
  return n;
}
function i4(e, t) {
  if (e === t) return e;
  var r = e.ancestors(), n = t.ancestors(), i = null;
  for (e = r.pop(), t = n.pop(); e === t; )
    i = e, e = r.pop(), t = n.pop();
  return i;
}
function a4() {
  for (var e = this, t = [e]; e = e.parent; ) t.push(e);
  return t;
}
function o4() {
  return Array.from(this);
}
function l4() {
  var e = [];
  return this.eachBefore(function(t) {
    t.children || e.push(t);
  }), e;
}
function u4() {
  var e = this, t = [];
  return e.each(function(r) {
    r !== e && t.push({
      source: r.parent,
      target: r
    });
  }), t;
}
function* s4() {
  var e = this, t, r = [e], n, i, a;
  do
    for (t = r.reverse(), r = []; e = t.pop(); )
      if (yield e, n = e.children) for (i = 0, a = n.length; i < a; ++i) r.push(n[i]);
  while (r.length);
}
function F1(e, t) {
  e instanceof Map ? (e = [void 0, e], t === void 0 && (t = d4)) : t === void 0 && (t = f4);
  for (var r = new $o(e), n, i = [r], a, o, l, u; n = i.pop(); ) if ((o = t(n.data)) && (u = (o = Array.from(o)).length))
    for (n.children = o, l = u - 1; l >= 0; --l)
      i.push(a = o[l] = new $o(o[l])), a.parent = n, a.depth = n.depth + 1;
  return r.eachBefore(h4);
}
function c4() {
  return F1(this).eachBefore(v4);
}
function f4(e) {
  return e.children;
}
function d4(e) {
  return Array.isArray(e) ? e[1] : null;
}
function v4(e) {
  e.data.value !== void 0 && (e.value = e.data.value), e.data = e.data.data;
}
function h4(e) {
  var t = 0;
  do
    e.height = t;
  while ((e = e.parent) && e.height < ++t);
}
function $o(e) {
  this.data = e, this.depth = this.height = 0, this.parent = null;
}
$o.prototype = F1.prototype = {
  constructor: $o,
  count: X5,
  each: Z5,
  eachAfter: J5,
  eachBefore: Q5,
  find: e4,
  sum: t4,
  sort: r4,
  path: n4,
  ancestors: a4,
  descendants: o4,
  leaves: l4,
  links: u4,
  copy: c4,
  [Symbol.iterator]: s4
};
function p4(e) {
  if (typeof e != "function") throw new Error();
  return e;
}
function fi() {
  return 0;
}
function di(e) {
  return function() {
    return e;
  };
}
function m4(e) {
  e.x0 = Math.round(e.x0), e.y0 = Math.round(e.y0), e.x1 = Math.round(e.x1), e.y1 = Math.round(e.y1);
}
function y4(e, t, r, n, i) {
  for (var a = e.children, o, l = -1, u = a.length, s = e.value && (n - t) / e.value; ++l < u; )
    o = a[l], o.y0 = r, o.y1 = i, o.x0 = t, o.x1 = t += o.value * s;
}
function g4(e, t, r, n, i) {
  for (var a = e.children, o, l = -1, u = a.length, s = e.value && (i - r) / e.value; ++l < u; )
    o = a[l], o.x0 = t, o.x1 = n, o.y0 = r, o.y1 = r += o.value * s;
}
var b4 = (1 + Math.sqrt(5)) / 2;
function w4(e, t, r, n, i, a) {
  for (var o = [], l = t.children, u, s, c = 0, f = 0, d = l.length, v, h, m = t.value, g, p, x, _, P, A, O; c < d; ) {
    v = i - r, h = a - n;
    do
      g = l[f++].value;
    while (!g && f < d);
    for (p = x = g, A = Math.max(h / v, v / h) / (m * e), O = g * g * A, P = Math.max(x / O, O / p); f < d; ++f) {
      if (g += s = l[f].value, s < p && (p = s), s > x && (x = s), O = g * g * A, _ = Math.max(x / O, O / p), _ > P) {
        g -= s;
        break;
      }
      P = _;
    }
    o.push(u = {
      value: g,
      dice: v < h,
      children: l.slice(c, f)
    }), u.dice ? y4(u, r, n, i, m ? n += h * g / m : a) : g4(u, r, n, m ? r += v * g / m : i, a), m -= g, c = f;
  }
  return o;
}
var x4 = (function e(t) {
  function r(n, i, a, o, l) {
    w4(t, n, i, a, o, l);
  }
  return r.ratio = function(n) {
    return e((n = +n) > 1 ? n : 1);
  }, r;
})(b4);
function sK() {
  var e = x4, t = !1, r = 1, n = 1, i = [0], a = fi, o = fi, l = fi, u = fi, s = fi;
  function c(d) {
    return d.x0 = d.y0 = 0, d.x1 = r, d.y1 = n, d.eachBefore(f), i = [0], t && d.eachBefore(m4), d;
  }
  function f(d) {
    var v = i[d.depth], h = d.x0 + v, m = d.y0 + v, g = d.x1 - v, p = d.y1 - v;
    g < h && (h = g = (h + g) / 2), p < m && (m = p = (m + p) / 2), d.x0 = h, d.y0 = m, d.x1 = g, d.y1 = p, d.children && (v = i[d.depth + 1] = a(d) / 2, h += s(d) - v, m += o(d) - v, g -= l(d) - v, p -= u(d) - v, g < h && (h = g = (h + g) / 2), p < m && (m = p = (m + p) / 2), e(d, h, m, g, p));
  }
  return c.round = function(d) {
    return arguments.length ? (t = !!d, c) : t;
  }, c.size = function(d) {
    return arguments.length ? (r = +d[0], n = +d[1], c) : [r, n];
  }, c.tile = function(d) {
    return arguments.length ? (e = p4(d), c) : e;
  }, c.padding = function(d) {
    return arguments.length ? c.paddingInner(d).paddingOuter(d) : c.paddingInner();
  }, c.paddingInner = function(d) {
    return arguments.length ? (a = typeof d == "function" ? d : di(+d), c) : a;
  }, c.paddingOuter = function(d) {
    return arguments.length ? c.paddingTop(d).paddingRight(d).paddingBottom(d).paddingLeft(d) : c.paddingTop();
  }, c.paddingTop = function(d) {
    return arguments.length ? (o = typeof d == "function" ? d : di(+d), c) : o;
  }, c.paddingRight = function(d) {
    return arguments.length ? (l = typeof d == "function" ? d : di(+d), c) : l;
  }, c.paddingBottom = function(d) {
    return arguments.length ? (u = typeof d == "function" ? d : di(+d), c) : u;
  }, c.paddingLeft = function(d) {
    return arguments.length ? (s = typeof d == "function" ? d : di(+d), c) : s;
  }, c;
}
function _4(e) {
  for (var t = e.length / 6 | 0, r = new Array(t), n = 0; n < t; ) r[n] = "#" + e.slice(n * 6, ++n * 6);
  return r;
}
var cK = _4("4e79a7f28e2ce1575976b7b259a14fedc949af7aa1ff9da79c755fbab0ab");
function $p(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r < n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r < i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function K1(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r > n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r > i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function mu(e, t) {
  let r = 0;
  if (t === void 0)
    for (let n of e) (n = +n) && (r += n);
  else {
    let n = -1;
    for (let i of e) (i = +t(i, ++n, e)) && (r += i);
  }
  return r;
}
function P4(e) {
  return e.target.depth;
}
function fK(e) {
  return e.depth;
}
function dK(e, t) {
  return t - 1 - e.height;
}
function O4(e, t) {
  return e.sourceLinks.length ? e.depth : t - 1;
}
function vK(e) {
  return e.targetLinks.length ? e.depth : e.sourceLinks.length ? K1(e.sourceLinks, P4) - 1 : 0;
}
function ka(e) {
  return function() {
    return e;
  };
}
function Lp(e, t) {
  return Lo(e.source, t.source) || e.index - t.index;
}
function Rp(e, t) {
  return Lo(e.target, t.target) || e.index - t.index;
}
function Lo(e, t) {
  return e.y0 - t.y0;
}
function yu(e) {
  return e.value;
}
function A4(e) {
  return e.index;
}
function S4(e) {
  return e.nodes;
}
function E4(e) {
  return e.links;
}
function Bp(e, t) {
  const r = e.get(t);
  if (!r) throw new Error("missing: " + t);
  return r;
}
function zp({ nodes: e }) {
  for (const t of e) {
    let r = t.y0, n = r;
    for (const i of t.sourceLinks)
      i.y0 = r + i.width / 2, r += i.width;
    for (const i of t.targetLinks)
      i.y1 = n + i.width / 2, n += i.width;
  }
}
function hK() {
  let e = 0, t = 0, r = 1, n = 1, i = 24, a = 8, o, l = A4, u = O4, s, c, f = S4, d = E4, v = 6;
  function h() {
    const N = {
      nodes: f.apply(null, arguments),
      links: d.apply(null, arguments)
    };
    return m(N), g(N), p(N), x(N), A(N), zp(N), N;
  }
  h.update = function(N) {
    return zp(N), N;
  }, h.nodeId = function(N) {
    return arguments.length ? (l = typeof N == "function" ? N : ka(N), h) : l;
  }, h.nodeAlign = function(N) {
    return arguments.length ? (u = typeof N == "function" ? N : ka(N), h) : u;
  }, h.nodeSort = function(N) {
    return arguments.length ? (s = N, h) : s;
  }, h.nodeWidth = function(N) {
    return arguments.length ? (i = +N, h) : i;
  }, h.nodePadding = function(N) {
    return arguments.length ? (a = o = +N, h) : a;
  }, h.nodes = function(N) {
    return arguments.length ? (f = typeof N == "function" ? N : ka(N), h) : f;
  }, h.links = function(N) {
    return arguments.length ? (d = typeof N == "function" ? N : ka(N), h) : d;
  }, h.linkSort = function(N) {
    return arguments.length ? (c = N, h) : c;
  }, h.size = function(N) {
    return arguments.length ? (e = t = 0, r = +N[0], n = +N[1], h) : [r - e, n - t];
  }, h.extent = function(N) {
    return arguments.length ? (e = +N[0][0], r = +N[1][0], t = +N[0][1], n = +N[1][1], h) : [[e, t], [r, n]];
  }, h.iterations = function(N) {
    return arguments.length ? (v = +N, h) : v;
  };
  function m({ nodes: N, links: U }) {
    for (const [b, w] of N.entries())
      w.index = b, w.sourceLinks = [], w.targetLinks = [];
    const K = new Map(N.map((b, w) => [l(b, w, N), b]));
    for (const [b, w] of U.entries()) {
      w.index = b;
      let { source: E, target: S } = w;
      typeof E != "object" && (E = w.source = Bp(K, E)), typeof S != "object" && (S = w.target = Bp(K, S)), E.sourceLinks.push(w), S.targetLinks.push(w);
    }
    if (c != null) for (const { sourceLinks: b, targetLinks: w } of N)
      b.sort(c), w.sort(c);
  }
  function g({ nodes: N }) {
    for (const U of N) U.value = U.fixedValue === void 0 ? Math.max(mu(U.sourceLinks, yu), mu(U.targetLinks, yu)) : U.fixedValue;
  }
  function p({ nodes: N }) {
    const U = N.length;
    let K = new Set(N), b = /* @__PURE__ */ new Set(), w = 0;
    for (; K.size; ) {
      for (const E of K) {
        E.depth = w;
        for (const { target: S } of E.sourceLinks) b.add(S);
      }
      if (++w > U) throw new Error("circular link");
      K = b, b = /* @__PURE__ */ new Set();
    }
  }
  function x({ nodes: N }) {
    const U = N.length;
    let K = new Set(N), b = /* @__PURE__ */ new Set(), w = 0;
    for (; K.size; ) {
      for (const E of K) {
        E.height = w;
        for (const { source: S } of E.targetLinks) b.add(S);
      }
      if (++w > U) throw new Error("circular link");
      K = b, b = /* @__PURE__ */ new Set();
    }
  }
  function _({ nodes: N }) {
    const U = $p(N, (w) => w.depth) + 1, K = (r - e - i) / (U - 1), b = new Array(U);
    for (const w of N) {
      const E = Math.max(0, Math.min(U - 1, Math.floor(u.call(null, w, U))));
      w.layer = E, w.x0 = e + E * K, w.x1 = w.x0 + i, b[E] ? b[E].push(w) : b[E] = [w];
    }
    if (s) for (const w of b) w.sort(s);
    return b;
  }
  function P(N) {
    const U = K1(N, (K) => (n - t - (K.length - 1) * o) / mu(K, yu));
    for (const K of N) {
      let b = t;
      for (const w of K) {
        w.y0 = b, w.y1 = b + w.value * U, b = w.y1 + o;
        for (const E of w.sourceLinks) E.width = E.value * U;
      }
      b = (n - b + o) / (K.length + 1);
      for (let w = 0; w < K.length; ++w) {
        const E = K[w];
        E.y0 += b * (w + 1), E.y1 += b * (w + 1);
      }
      L(K);
    }
  }
  function A(N) {
    const U = _(N);
    o = Math.min(a, (n - t) / ($p(U, (K) => K.length) - 1)), P(U);
    for (let K = 0; K < v; ++K) {
      const b = Math.pow(0.99, K), w = Math.max(1 - b, (K + 1) / v);
      j(U, b, w), O(U, b, w);
    }
  }
  function O(N, U, K) {
    for (let b = 1, w = N.length; b < w; ++b) {
      const E = N[b];
      for (const S of E) {
        let I = 0, k = 0;
        for (const { source: z, value: q } of S.targetLinks) {
          let X = q * (S.layer - z.layer);
          I += $(z, S) * X, k += X;
        }
        if (!(k > 0)) continue;
        let R = (I / k - S.y0) * U;
        S.y0 += R, S.y1 += R, D(S);
      }
      s === void 0 && E.sort(Lo), T(E, K);
    }
  }
  function j(N, U, K) {
    for (let b = N.length - 2; b >= 0; --b) {
      const w = N[b];
      for (const E of w) {
        let S = 0, I = 0;
        for (const { target: R, value: z } of E.sourceLinks) {
          let q = z * (R.layer - E.layer);
          S += W(E, R) * q, I += q;
        }
        if (!(I > 0)) continue;
        let k = (S / I - E.y0) * U;
        E.y0 += k, E.y1 += k, D(E);
      }
      s === void 0 && w.sort(Lo), T(w, K);
    }
  }
  function T(N, U) {
    const K = N.length >> 1, b = N[K];
    F(N, b.y0 - o, K - 1, U), M(N, b.y1 + o, K + 1, U), F(N, n, N.length - 1, U), M(N, t, 0, U);
  }
  function M(N, U, K, b) {
    for (; K < N.length; ++K) {
      const w = N[K], E = (U - w.y0) * b;
      E > 1e-6 && (w.y0 += E, w.y1 += E), U = w.y1 + o;
    }
  }
  function F(N, U, K, b) {
    for (; K >= 0; --K) {
      const w = N[K], E = (w.y1 - U) * b;
      E > 1e-6 && (w.y0 -= E, w.y1 -= E), U = w.y0 - o;
    }
  }
  function D({ sourceLinks: N, targetLinks: U }) {
    if (c === void 0) {
      for (const { source: { sourceLinks: K } } of U) K.sort(Rp);
      for (const { target: { targetLinks: K } } of N) K.sort(Lp);
    }
  }
  function L(N) {
    if (c === void 0) for (const { sourceLinks: U, targetLinks: K } of N)
      U.sort(Rp), K.sort(Lp);
  }
  function $(N, U) {
    let K = N.y0 - (N.sourceLinks.length - 1) * o / 2;
    for (const { target: b, width: w } of N.sourceLinks) {
      if (b === U) break;
      K += w + o;
    }
    for (const { source: b, width: w } of U.targetLinks) {
      if (b === N) break;
      K -= w;
    }
    return K;
  }
  function W(N, U) {
    let K = U.y0 - (U.targetLinks.length - 1) * o / 2;
    for (const { source: b, width: w } of U.targetLinks) {
      if (b === N) break;
      K += w + o;
    }
    for (const { target: b, width: w } of N.sourceLinks) {
      if (b === U) break;
      K -= w;
    }
    return K;
  }
  return h;
}
var ms = Math.PI, ys = 2 * ms, zr = 1e-6, k4 = ys - zr;
function gs() {
  this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "";
}
function W1() {
  return new gs();
}
gs.prototype = W1.prototype = {
  constructor: gs,
  moveTo: function(e, t) {
    this._ += "M" + (this._x0 = this._x1 = +e) + "," + (this._y0 = this._y1 = +t);
  },
  closePath: function() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._ += "Z");
  },
  lineTo: function(e, t) {
    this._ += "L" + (this._x1 = +e) + "," + (this._y1 = +t);
  },
  quadraticCurveTo: function(e, t, r, n) {
    this._ += "Q" + +e + "," + +t + "," + (this._x1 = +r) + "," + (this._y1 = +n);
  },
  bezierCurveTo: function(e, t, r, n, i, a) {
    this._ += "C" + +e + "," + +t + "," + +r + "," + +n + "," + (this._x1 = +i) + "," + (this._y1 = +a);
  },
  arcTo: function(e, t, r, n, i) {
    e = +e, t = +t, r = +r, n = +n, i = +i;
    var a = this._x1, o = this._y1, l = r - e, u = n - t, s = a - e, c = o - t, f = s * s + c * c;
    if (i < 0) throw new Error("negative radius: " + i);
    if (this._x1 === null) this._ += "M" + (this._x1 = e) + "," + (this._y1 = t);
    else if (f > zr) if (!(Math.abs(c * l - u * s) > zr) || !i) this._ += "L" + (this._x1 = e) + "," + (this._y1 = t);
    else {
      var d = r - a, v = n - o, h = l * l + u * u, m = d * d + v * v, g = Math.sqrt(h), p = Math.sqrt(f), x = i * Math.tan((ms - Math.acos((h + f - m) / (2 * g * p))) / 2), _ = x / p, P = x / g;
      Math.abs(_ - 1) > zr && (this._ += "L" + (e + _ * s) + "," + (t + _ * c)), this._ += "A" + i + "," + i + ",0,0," + +(c * d > s * v) + "," + (this._x1 = e + P * l) + "," + (this._y1 = t + P * u);
    }
  },
  arc: function(e, t, r, n, i, a) {
    e = +e, t = +t, r = +r, a = !!a;
    var o = r * Math.cos(n), l = r * Math.sin(n), u = e + o, s = t + l, c = 1 ^ a, f = a ? n - i : i - n;
    if (r < 0) throw new Error("negative radius: " + r);
    this._x1 === null ? this._ += "M" + u + "," + s : (Math.abs(this._x1 - u) > zr || Math.abs(this._y1 - s) > zr) && (this._ += "L" + u + "," + s), r && (f < 0 && (f = f % ys + ys), f > k4 ? this._ += "A" + r + "," + r + ",0,1," + c + "," + (e - o) + "," + (t - l) + "A" + r + "," + r + ",0,1," + c + "," + (this._x1 = u) + "," + (this._y1 = s) : f > zr && (this._ += "A" + r + "," + r + ",0," + +(f >= ms) + "," + c + "," + (this._x1 = e + r * Math.cos(i)) + "," + (this._y1 = t + r * Math.sin(i))));
  },
  rect: function(e, t, r, n) {
    this._ += "M" + (this._x0 = this._x1 = +e) + "," + (this._y0 = this._y1 = +t) + "h" + +r + "v" + +n + "h" + -r + "Z";
  },
  toString: function() {
    return this._;
  }
};
function Fp(e) {
  return function() {
    return e;
  };
}
function j4(e) {
  return e[0];
}
function I4(e) {
  return e[1];
}
var C4 = Array.prototype.slice;
function T4(e) {
  return e.source;
}
function M4(e) {
  return e.target;
}
function D4(e) {
  var t = T4, r = M4, n = j4, i = I4, a = null;
  function o() {
    var l, u = C4.call(arguments), s = t.apply(this, u), c = r.apply(this, u);
    if (a || (a = l = W1()), e(a, +n.apply(this, (u[0] = s, u)), +i.apply(this, u), +n.apply(this, (u[0] = c, u)), +i.apply(this, u)), l) return a = null, l + "" || null;
  }
  return o.source = function(l) {
    return arguments.length ? (t = l, o) : t;
  }, o.target = function(l) {
    return arguments.length ? (r = l, o) : r;
  }, o.x = function(l) {
    return arguments.length ? (n = typeof l == "function" ? l : Fp(+l), o) : n;
  }, o.y = function(l) {
    return arguments.length ? (i = typeof l == "function" ? l : Fp(+l), o) : i;
  }, o.context = function(l) {
    return arguments.length ? (a = l ?? null, o) : a;
  }, o;
}
function N4(e, t, r, n, i) {
  e.moveTo(t, r), e.bezierCurveTo(t = (t + n) / 2, r, t, i, n, i);
}
function $4() {
  return D4(N4);
}
function L4(e) {
  return [e.source.x1, e.y0];
}
function R4(e) {
  return [e.target.x0, e.y1];
}
function pK() {
  return $4().source(L4).target(R4);
}
export {
  dv as $,
  jl as A,
  XE as B,
  wL as C,
  Fo as Ct,
  kM as D,
  ie as Dt,
  qM as E,
  G1 as Et,
  QE as F,
  Wr as G,
  Yi as H,
  yo as I,
  uc as J,
  mo as K,
  JE as L,
  vj as M,
  Fg as N,
  QT as O,
  gc as P,
  vv as Q,
  wl as R,
  QL as S,
  em as St,
  iN as T,
  Z1 as Tt,
  mc as U,
  ZE as V,
  hc as W,
  ic as X,
  iF as Y,
  nc as Z,
  tK as _,
  Lw as _t,
  fK as a,
  Kw as at,
  _3 as b,
  Pw as bt,
  sK as c,
  Bw as ct,
  lK as d,
  G4 as dt,
  VO as et,
  oK as f,
  Y4 as ft,
  rK as g,
  Rw as gt,
  nK as h,
  q4 as ht,
  O4 as i,
  Ww as it,
  BF as j,
  wr as k,
  F1 as l,
  Z4 as lt,
  iK as m,
  H4 as mt,
  hK as n,
  qw as nt,
  dK as o,
  zw as ot,
  aK as p,
  V4 as pt,
  Sg as q,
  vK as r,
  Uw as rt,
  cK as s,
  Fw as st,
  pK as t,
  Q4 as tt,
  uK as u,
  X4 as ut,
  G3 as v,
  $w as vt,
  d$ as w,
  K4 as wt,
  SR as x,
  U4 as xt,
  L3 as y,
  _w as yt,
  $n as z
};

//# sourceMappingURL=recharts.js.map