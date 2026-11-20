import { a as nt, r as C1, t as J } from "../rolldown-runtime.js";
import { i as ls, r as I1 } from "./react.js";
var v = /* @__PURE__ */ nt(ls()), us = /* @__PURE__ */ nt(I1());
function Ip(e) {
  var t, r, n = "";
  if (typeof e == "string" || typeof e == "number") n += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var i = e.length;
    for (t = 0; t < i; t++) e[t] && (r = Ip(e[t])) && (n && (n += " "), n += r);
  } else for (r in e) e[r] && (n && (n += " "), n += r);
  return n;
}
function ne() {
  for (var e, t, r = 0, n = "", i = arguments.length; r < i; r++) (e = arguments[r]) && (t = Ip(e)) && (n && (n += " "), n += t);
  return n;
}
var M1 = /* @__PURE__ */ J(((e) => {
  var t = ls();
  function r(d, h) {
    return d === h && (d !== 0 || 1 / d === 1 / h) || d !== d && h !== h;
  }
  var n = typeof Object.is == "function" ? Object.is : r, i = t.useState, a = t.useEffect, o = t.useLayoutEffect, l = t.useDebugValue;
  function u(d, h) {
    var p = h(), y = i({ inst: {
      value: p,
      getSnapshot: h
    } }), g = y[0].inst, m = y[1];
    return o(function() {
      g.value = p, g.getSnapshot = h, s(g) && m({ inst: g });
    }, [
      d,
      p,
      h
    ]), a(function() {
      return s(g) && m({ inst: g }), d(function() {
        s(g) && m({ inst: g });
      });
    }, [d]), l(p), p;
  }
  function s(d) {
    var h = d.getSnapshot;
    d = d.value;
    try {
      var p = h();
      return !n(d, p);
    } catch {
      return !0;
    }
  }
  function c(d, h) {
    return h();
  }
  var f = typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u" ? c : u;
  e.useSyncExternalStore = t.useSyncExternalStore !== void 0 ? t.useSyncExternalStore : f;
})), T1 = /* @__PURE__ */ J(((e, t) => {
  t.exports = M1();
})), D1 = /* @__PURE__ */ J(((e) => {
  var t = ls(), r = T1();
  function n(c, f) {
    return c === f && (c !== 0 || 1 / c === 1 / f) || c !== c && f !== f;
  }
  var i = typeof Object.is == "function" ? Object.is : n, a = r.useSyncExternalStore, o = t.useRef, l = t.useEffect, u = t.useMemo, s = t.useDebugValue;
  e.useSyncExternalStoreWithSelector = function(c, f, d, h, p) {
    var y = o(null);
    if (y.current === null) {
      var g = {
        hasValue: !1,
        value: null
      };
      y.current = g;
    } else g = y.current;
    y = u(function() {
      function x(j) {
        if (!_) {
          if (_ = !0, P = j, j = h(j), p !== void 0 && g.hasValue) {
            var M = g.value;
            if (p(M, j)) return A = M;
          }
          return A = j;
        }
        if (M = A, i(P, j)) return M;
        var T = h(j);
        return p !== void 0 && p(M, T) ? (P = j, M) : (P = j, A = T);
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
      h,
      p
    ]);
    var m = a(c, y[0], y[1]);
    return l(function() {
      g.hasValue = !0, g.value = m;
    }, [m]), s(m), m;
  };
})), N1 = /* @__PURE__ */ J(((e, t) => {
  t.exports = D1();
})), $1 = [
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
function ss(e) {
  return typeof e != "string" ? !1 : $1.includes(e);
}
var L1 = /* @__PURE__ */ new Set([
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
function Mp(e) {
  return typeof e != "string" ? !1 : L1.has(e);
}
function Tp(e) {
  return typeof e == "string" && e.startsWith("data-");
}
function he(e) {
  if (typeof e != "object" || e === null) return {};
  var t = {};
  for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && (Mp(r) || Tp(r)) && (t[r] = e[r]);
  return t;
}
function Zt(e) {
  if (e == null) return null;
  if (/* @__PURE__ */ (0, v.isValidElement)(e) && typeof e.props == "object" && e.props !== null) {
    var t = e.props;
    return he(t);
  }
  return typeof e == "object" && !Array.isArray(e) ? he(e) : null;
}
function Oe(e) {
  var t = {};
  for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && (Mp(r) || Tp(r) || ss(r)) && (t[r] = e[r]);
  return t;
}
function R1(e) {
  return e == null ? null : /* @__PURE__ */ (0, v.isValidElement)(e) ? Oe(e.props) : typeof e == "object" && !Array.isArray(e) ? Oe(e) : null;
}
var B1 = [
  "children",
  "width",
  "height",
  "viewBox",
  "className",
  "style",
  "title",
  "desc"
];
function ou() {
  return ou = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, ou.apply(null, arguments);
}
function z1(e, t) {
  if (e == null) return {};
  var r, n, i = F1(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function F1(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var cs = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { children: r, width: n, height: i, viewBox: a, className: o, style: l, title: u, desc: s } = e, c = z1(e, B1), f = a || {
    width: n,
    height: i,
    x: 0,
    y: 0
  }, d = ne("recharts-surface", o);
  return /* @__PURE__ */ v.createElement("svg", ou({}, Oe(c), {
    className: d,
    width: n,
    height: i,
    style: l,
    viewBox: "".concat(f.x, " ").concat(f.y, " ").concat(f.width, " ").concat(f.height),
    ref: t
  }), /* @__PURE__ */ v.createElement("title", null, u), /* @__PURE__ */ v.createElement("desc", null, s), r);
}), K1 = N1(), W1 = ["children", "className"];
function lu() {
  return lu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, lu.apply(null, arguments);
}
function U1(e, t) {
  if (e == null) return {};
  var r, n, i = q1(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function q1(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var fe = /* @__PURE__ */ v.forwardRef((e, t) => {
  var { children: r, className: n } = e, i = U1(e, W1), a = ne("recharts-layer", n);
  return /* @__PURE__ */ v.createElement("g", lu({ className: a }, Oe(i), { ref: t }), r);
}), Dp = /* @__PURE__ */ (0, v.createContext)(null), H1 = () => (0, v.useContext)(Dp);
function re(e) {
  return function() {
    return e;
  };
}
var mf = Math.abs, ze = Math.atan2, Ut = Math.cos, V1 = Math.max, kl = Math.min, Ge = Math.sin, Be = Math.sqrt;
var mr = Math.PI, Oa = mr / 2, vr = 2 * mr;
function Y1(e) {
  return e > 1 ? 0 : e < -1 ? mr : Math.acos(e);
}
function yf(e) {
  return e >= 1 ? Oa : e <= -1 ? -Oa : Math.asin(e);
}
var uu = Math.PI, su = 2 * uu, kr = 1e-6, G1 = su - kr;
function Np(e) {
  this._ += e[0];
  for (let t = 1, r = e.length; t < r; ++t) this._ += arguments[t] + e[t];
}
function X1(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return Np;
  const r = 10 ** t;
  return function(n) {
    this._ += n[0];
    for (let i = 1, a = n.length; i < a; ++i) this._ += Math.round(arguments[i] * r) / r + n[i];
  };
}
var fs = class {
  constructor(e) {
    this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Np : X1(e);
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
    else if (f > kr) if (!(Math.abs(c * l - u * s) > kr) || !i) this._append`L${this._x1 = e},${this._y1 = t}`;
    else {
      let d = r - a, h = n - o, p = l * l + u * u, y = d * d + h * h, g = Math.sqrt(p), m = Math.sqrt(f), x = i * Math.tan((uu - Math.acos((p + f - y) / (2 * g * m))) / 2), _ = x / m, P = x / g;
      Math.abs(_ - 1) > kr && this._append`L${e + _ * s},${t + _ * c}`, this._append`A${i},${i},0,0,${+(c * d > s * h)},${this._x1 = e + P * l},${this._y1 = t + P * u}`;
    }
  }
  arc(e, t, r, n, i, a) {
    if (e = +e, t = +t, r = +r, a = !!a, r < 0) throw new Error(`negative radius: ${r}`);
    let o = r * Math.cos(n), l = r * Math.sin(n), u = e + o, s = t + l, c = 1 ^ a, f = a ? n - i : i - n;
    this._x1 === null ? this._append`M${u},${s}` : (Math.abs(this._x1 - u) > kr || Math.abs(this._y1 - s) > kr) && this._append`L${u},${s}`, r && (f < 0 && (f = f % su + su), f > G1 ? this._append`A${r},${r},0,1,${c},${e - o},${t - l}A${r},${r},0,1,${c},${this._x1 = u},${this._y1 = s}` : f > kr && this._append`A${r},${r},0,${+(f >= uu)},${c},${this._x1 = e + r * Math.cos(i)},${this._y1 = t + r * Math.sin(i)}`);
  }
  rect(e, t, r, n) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}h${r = +r}v${+n}h${-r}Z`;
  }
  toString() {
    return this._;
  }
};
function Z1() {
  return new fs();
}
Z1.prototype = fs.prototype;
function Eo(e) {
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
  }, () => new fs(t);
}
function Q1(e) {
  return e.innerRadius;
}
function J1(e) {
  return e.outerRadius;
}
function ew(e) {
  return e.startAngle;
}
function tw(e) {
  return e.endAngle;
}
function rw(e) {
  return e && e.padAngle;
}
function nw(e, t, r, n, i, a, o, l) {
  var u = r - e, s = n - t, c = o - i, f = l - a, d = f * u - c * s;
  if (!(d * d < 1e-12))
    return d = (c * (t - a) - f * (e - i)) / d, [e + d * u, t + d * s];
}
function Qi(e, t, r, n, i, a, o) {
  var l = e - r, u = t - n, s = (o ? a : -a) / Be(l * l + u * u), c = s * u, f = -s * l, d = e + c, h = t + f, p = r + c, y = n + f, g = (d + p) / 2, m = (h + y) / 2, x = p - d, _ = y - h, P = x * x + _ * _, A = i - a, O = d * y - p * h, j = (_ < 0 ? -1 : 1) * Be(V1(0, A * A * P - O * O)), M = (O * _ - x * j) / P, T = (-O * x - _ * j) / P, F = (O * _ + x * j) / P, D = (-O * x + _ * j) / P, L = M - g, $ = T - m, W = F - g, N = D - m;
  return L * L + $ * $ > W * W + N * N && (M = F, T = D), {
    cx: M,
    cy: T,
    x01: -c,
    y01: -f,
    x11: M * (i / A - 1),
    y11: T * (i / A - 1)
  };
}
function A4() {
  var e = Q1, t = J1, r = re(0), n = null, i = ew, a = tw, o = rw, l = null, u = Eo(s);
  function s() {
    var c, f, d = +e.apply(this, arguments), h = +t.apply(this, arguments), p = i.apply(this, arguments) - Oa, y = a.apply(this, arguments) - Oa, g = mf(y - p), m = y > p;
    if (l || (l = c = u()), h < d && (f = h, h = d, d = f), !(h > 1e-12)) l.moveTo(0, 0);
    else if (g > vr - 1e-12)
      l.moveTo(h * Ut(p), h * Ge(p)), l.arc(0, 0, h, p, y, !m), d > 1e-12 && (l.moveTo(d * Ut(y), d * Ge(y)), l.arc(0, 0, d, y, p, m));
    else {
      var x = p, _ = y, P = p, A = y, O = g, j = g, M = o.apply(this, arguments) / 2, T = M > 1e-12 && (n ? +n.apply(this, arguments) : Be(d * d + h * h)), F = kl(mf(h - d) / 2, +r.apply(this, arguments)), D = F, L = F, $, W;
      if (T > 1e-12) {
        var N = yf(T / d * Ge(M)), U = yf(T / h * Ge(M));
        (O -= N * 2) > 1e-12 ? (N *= m ? 1 : -1, P += N, A -= N) : (O = 0, P = A = (p + y) / 2), (j -= U * 2) > 1e-12 ? (U *= m ? 1 : -1, x += U, _ -= U) : (j = 0, x = _ = (p + y) / 2);
      }
      var K = h * Ut(x), b = h * Ge(x), w = d * Ut(A), E = d * Ge(A);
      if (F > 1e-12) {
        var S = h * Ut(_), C = h * Ge(_), k = d * Ut(P), R = d * Ge(P), z;
        if (g < mr) if (z = nw(K, b, k, R, S, C, w, E)) {
          var q = K - z[0], X = b - z[1], Y = S - z[0], B = C - z[1], V = 1 / Ge(Y1((q * Y + X * B) / (Be(q * q + X * X) * Be(Y * Y + B * B))) / 2), Q = Be(z[0] * z[0] + z[1] * z[1]);
          D = kl(F, (d - Q) / (V - 1)), L = kl(F, (h - Q) / (V + 1));
        } else D = L = 0;
      }
      j > 1e-12 ? L > 1e-12 ? ($ = Qi(k, R, K, b, h, L, m), W = Qi(S, C, w, E, h, L, m), l.moveTo($.cx + $.x01, $.cy + $.y01), L < F ? l.arc($.cx, $.cy, L, ze($.y01, $.x01), ze(W.y01, W.x01), !m) : (l.arc($.cx, $.cy, L, ze($.y01, $.x01), ze($.y11, $.x11), !m), l.arc(0, 0, h, ze($.cy + $.y11, $.cx + $.x11), ze(W.cy + W.y11, W.cx + W.x11), !m), l.arc(W.cx, W.cy, L, ze(W.y11, W.x11), ze(W.y01, W.x01), !m))) : (l.moveTo(K, b), l.arc(0, 0, h, x, _, !m)) : l.moveTo(K, b), !(d > 1e-12) || !(O > 1e-12) ? l.lineTo(w, E) : D > 1e-12 ? ($ = Qi(w, E, S, C, d, -D, m), W = Qi(K, b, k, R, d, -D, m), l.lineTo($.cx + $.x01, $.cy + $.y01), D < F ? l.arc($.cx, $.cy, D, ze($.y01, $.x01), ze(W.y01, W.x01), !m) : (l.arc($.cx, $.cy, D, ze($.y01, $.x01), ze($.y11, $.x11), !m), l.arc(0, 0, d, ze($.cy + $.y11, $.cx + $.x11), ze(W.cy + W.y11, W.cx + W.x11), m), l.arc(W.cx, W.cy, D, ze(W.y11, W.x11), ze(W.y01, W.x01), !m))) : l.arc(0, 0, d, A, P, m);
    }
    if (l.closePath(), c) return l = null, c + "" || null;
  }
  return s.centroid = function() {
    var c = (+e.apply(this, arguments) + +t.apply(this, arguments)) / 2, f = (+i.apply(this, arguments) + +a.apply(this, arguments)) / 2 - mr / 2;
    return [Ut(f) * c, Ge(f) * c];
  }, s.innerRadius = function(c) {
    return arguments.length ? (e = typeof c == "function" ? c : re(+c), s) : e;
  }, s.outerRadius = function(c) {
    return arguments.length ? (t = typeof c == "function" ? c : re(+c), s) : t;
  }, s.cornerRadius = function(c) {
    return arguments.length ? (r = typeof c == "function" ? c : re(+c), s) : r;
  }, s.padRadius = function(c) {
    return arguments.length ? (n = c == null ? null : typeof c == "function" ? c : re(+c), s) : n;
  }, s.startAngle = function(c) {
    return arguments.length ? (i = typeof c == "function" ? c : re(+c), s) : i;
  }, s.endAngle = function(c) {
    return arguments.length ? (a = typeof c == "function" ? c : re(+c), s) : a;
  }, s.padAngle = function(c) {
    return arguments.length ? (o = typeof c == "function" ? c : re(+c), s) : o;
  }, s.context = function(c) {
    return arguments.length ? (l = c ?? null, s) : l;
  }, s;
}
var S4 = Array.prototype.slice;
function ko(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function $p(e) {
  this._context = e;
}
$p.prototype = {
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
function jo(e) {
  return new $p(e);
}
function Lp(e) {
  return e[0];
}
function Rp(e) {
  return e[1];
}
function Bp(e, t) {
  var r = re(!0), n = null, i = jo, a = null, o = Eo(l);
  e = typeof e == "function" ? e : e === void 0 ? Lp : re(e), t = typeof t == "function" ? t : t === void 0 ? Rp : re(t);
  function l(u) {
    var s, c = (u = ko(u)).length, f, d = !1, h;
    for (n == null && (a = i(h = o())), s = 0; s <= c; ++s)
      !(s < c && r(f = u[s], s, u)) === d && ((d = !d) ? a.lineStart() : a.lineEnd()), d && a.point(+e(f, s, u), +t(f, s, u));
    if (h) return a = null, h + "" || null;
  }
  return l.x = function(u) {
    return arguments.length ? (e = typeof u == "function" ? u : re(+u), l) : e;
  }, l.y = function(u) {
    return arguments.length ? (t = typeof u == "function" ? u : re(+u), l) : t;
  }, l.defined = function(u) {
    return arguments.length ? (r = typeof u == "function" ? u : re(!!u), l) : r;
  }, l.curve = function(u) {
    return arguments.length ? (i = u, n != null && (a = i(n)), l) : i;
  }, l.context = function(u) {
    return arguments.length ? (u == null ? n = a = null : a = i(n = u), l) : n;
  }, l;
}
function Ji(e, t, r) {
  var n = null, i = re(!0), a = null, o = jo, l = null, u = Eo(s);
  e = typeof e == "function" ? e : e === void 0 ? Lp : re(+e), t = typeof t == "function" ? t : re(t === void 0 ? 0 : +t), r = typeof r == "function" ? r : r === void 0 ? Rp : re(+r);
  function s(f) {
    var d, h, p, y = (f = ko(f)).length, g, m = !1, x, _ = new Array(y), P = new Array(y);
    for (a == null && (l = o(x = u())), d = 0; d <= y; ++d) {
      if (!(d < y && i(g = f[d], d, f)) === m) if (m = !m)
        h = d, l.areaStart(), l.lineStart();
      else {
        for (l.lineEnd(), l.lineStart(), p = d - 1; p >= h; --p) l.point(_[p], P[p]);
        l.lineEnd(), l.areaEnd();
      }
      m && (_[d] = +e(g, d, f), P[d] = +t(g, d, f), l.point(n ? +n(g, d, f) : _[d], r ? +r(g, d, f) : P[d]));
    }
    if (x) return l = null, x + "" || null;
  }
  function c() {
    return Bp().defined(i).curve(o).context(a);
  }
  return s.x = function(f) {
    return arguments.length ? (e = typeof f == "function" ? f : re(+f), n = null, s) : e;
  }, s.x0 = function(f) {
    return arguments.length ? (e = typeof f == "function" ? f : re(+f), s) : e;
  }, s.x1 = function(f) {
    return arguments.length ? (n = f == null ? null : typeof f == "function" ? f : re(+f), s) : n;
  }, s.y = function(f) {
    return arguments.length ? (t = typeof f == "function" ? f : re(+f), r = null, s) : t;
  }, s.y0 = function(f) {
    return arguments.length ? (t = typeof f == "function" ? f : re(+f), s) : t;
  }, s.y1 = function(f) {
    return arguments.length ? (r = f == null ? null : typeof f == "function" ? f : re(+f), s) : r;
  }, s.lineX0 = s.lineY0 = function() {
    return c().x(e).y(t);
  }, s.lineY1 = function() {
    return c().x(e).y(r);
  }, s.lineX1 = function() {
    return c().x(n).y(t);
  }, s.defined = function(f) {
    return arguments.length ? (i = typeof f == "function" ? f : re(!!f), s) : i;
  }, s.curve = function(f) {
    return arguments.length ? (o = f, a != null && (l = o(a)), s) : o;
  }, s.context = function(f) {
    return arguments.length ? (f == null ? a = l = null : l = o(a = f), s) : a;
  }, s;
}
function iw(e, t) {
  return t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function aw(e) {
  return e;
}
function E4() {
  var e = aw, t = iw, r = null, n = re(0), i = re(vr), a = re(0);
  function o(l) {
    var u, s = (l = ko(l)).length, c, f, d = 0, h = new Array(s), p = new Array(s), y = +n.apply(this, arguments), g = Math.min(vr, Math.max(-vr, i.apply(this, arguments) - y)), m, x = Math.min(Math.abs(g) / s, a.apply(this, arguments)), _ = x * (g < 0 ? -1 : 1), P;
    for (u = 0; u < s; ++u) (P = p[h[u] = u] = +e(l[u], u, l)) > 0 && (d += P);
    for (t != null ? h.sort(function(A, O) {
      return t(p[A], p[O]);
    }) : r != null && h.sort(function(A, O) {
      return r(l[A], l[O]);
    }), u = 0, f = d ? (g - s * _) / d : 0; u < s; ++u, y = m) c = h[u], P = p[c], m = y + (P > 0 ? P * f : 0) + _, p[c] = {
      data: l[c],
      index: u,
      value: P,
      startAngle: y,
      endAngle: m,
      padAngle: x
    };
    return p;
  }
  return o.value = function(l) {
    return arguments.length ? (e = typeof l == "function" ? l : re(+l), o) : e;
  }, o.sortValues = function(l) {
    return arguments.length ? (t = l, r = null, o) : t;
  }, o.sort = function(l) {
    return arguments.length ? (r = l, t = null, o) : r;
  }, o.startAngle = function(l) {
    return arguments.length ? (n = typeof l == "function" ? l : re(+l), o) : n;
  }, o.endAngle = function(l) {
    return arguments.length ? (i = typeof l == "function" ? l : re(+l), o) : i;
  }, o.padAngle = function(l) {
    return arguments.length ? (a = typeof l == "function" ? l : re(+l), o) : a;
  }, o;
}
var zp = class {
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
function ow(e) {
  return new zp(e, !0);
}
function lw(e) {
  return new zp(e, !1);
}
var ds = { draw(e, t) {
  const r = Be(t / mr);
  e.moveTo(r, 0), e.arc(0, 0, r, 0, vr);
} }, uw = { draw(e, t) {
  const r = Be(t / 5) / 2;
  e.moveTo(-3 * r, -r), e.lineTo(-r, -r), e.lineTo(-r, -3 * r), e.lineTo(r, -3 * r), e.lineTo(r, -r), e.lineTo(3 * r, -r), e.lineTo(3 * r, r), e.lineTo(r, r), e.lineTo(r, 3 * r), e.lineTo(-r, 3 * r), e.lineTo(-r, r), e.lineTo(-3 * r, r), e.closePath();
} }, Fp = Be(1 / 3), sw = Fp * 2, cw = { draw(e, t) {
  const r = Be(t / sw), n = r * Fp;
  e.moveTo(0, -r), e.lineTo(n, 0), e.lineTo(0, r), e.lineTo(-n, 0), e.closePath();
} }, fw = { draw(e, t) {
  const r = Be(t), n = -r / 2;
  e.rect(n, n, r, r);
} }, dw = 0.8908130915292852, Kp = Ge(mr / 10) / Ge(7 * mr / 10), vw = Ge(vr / 10) * Kp, hw = -Ut(vr / 10) * Kp, pw = { draw(e, t) {
  const r = Be(t * dw), n = vw * r, i = hw * r;
  e.moveTo(0, -r), e.lineTo(n, i);
  for (let a = 1; a < 5; ++a) {
    const o = vr * a / 5, l = Ut(o), u = Ge(o);
    e.lineTo(u * r, -l * r), e.lineTo(l * n - u * i, u * n + l * i);
  }
  e.closePath();
} }, jl = Be(3), mw = { draw(e, t) {
  const r = -Be(t / (jl * 3));
  e.moveTo(0, r * 2), e.lineTo(-jl * r, -r), e.lineTo(jl * r, -r), e.closePath();
} }, it = -0.5, at = Be(3) / 2, cu = 1 / Be(12), yw = (cu / 2 + 1) * 3, gw = { draw(e, t) {
  const r = Be(t / yw), n = r / 2, i = r * cu, a = n, o = r * cu + r, l = -a, u = o;
  e.moveTo(n, i), e.lineTo(a, o), e.lineTo(l, u), e.lineTo(it * n - at * i, at * n + it * i), e.lineTo(it * a - at * o, at * a + it * o), e.lineTo(it * l - at * u, at * l + it * u), e.lineTo(it * n + at * i, it * i - at * n), e.lineTo(it * a + at * o, it * o - at * a), e.lineTo(it * l + at * u, it * u - at * l), e.closePath();
} };
function bw(e, t) {
  let r = null, n = Eo(i);
  e = typeof e == "function" ? e : re(e || ds), t = typeof t == "function" ? t : re(t === void 0 ? 64 : +t);
  function i() {
    let a;
    if (r || (r = a = n()), e.apply(this, arguments).draw(r, +t.apply(this, arguments)), a) return r = null, a + "" || null;
  }
  return i.type = function(a) {
    return arguments.length ? (e = typeof a == "function" ? a : re(a), i) : e;
  }, i.size = function(a) {
    return arguments.length ? (t = typeof a == "function" ? a : re(+a), i) : t;
  }, i.context = function(a) {
    return arguments.length ? (r = a ?? null, i) : r;
  }, i;
}
function yr() {
}
function Aa(e, t, r) {
  e._context.bezierCurveTo((2 * e._x0 + e._x1) / 3, (2 * e._y0 + e._y1) / 3, (e._x0 + 2 * e._x1) / 3, (e._y0 + 2 * e._y1) / 3, (e._x0 + 4 * e._x1 + t) / 6, (e._y0 + 4 * e._y1 + r) / 6);
}
function Co(e) {
  this._context = e;
}
Co.prototype = {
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
        Aa(this, this._x1, this._y1);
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
        Aa(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function ww(e) {
  return new Co(e);
}
function Wp(e) {
  this._context = e;
}
Wp.prototype = {
  areaStart: yr,
  areaEnd: yr,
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
        Aa(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function xw(e) {
  return new Wp(e);
}
function Up(e) {
  this._context = e;
}
Up.prototype = {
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
        Aa(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function _w(e) {
  return new Up(e);
}
function qp(e, t) {
  this._basis = new Co(e), this._beta = t;
}
qp.prototype = {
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
var k4 = (function e(t) {
  function r(n) {
    return t === 1 ? new Co(n) : new qp(n, t);
  }
  return r.beta = function(n) {
    return e(+n);
  }, r;
})(0.85);
function Sa(e, t, r) {
  e._context.bezierCurveTo(e._x1 + e._k * (e._x2 - e._x0), e._y1 + e._k * (e._y2 - e._y0), e._x2 + e._k * (e._x1 - t), e._y2 + e._k * (e._y1 - r), e._x2, e._y2);
}
function vs(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
vs.prototype = {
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
        Sa(this, this._x1, this._y1);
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
        Sa(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var j4 = (function e(t) {
  function r(n) {
    return new vs(n, t);
  }
  return r.tension = function(n) {
    return e(+n);
  }, r;
})(0);
function hs(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
hs.prototype = {
  areaStart: yr,
  areaEnd: yr,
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
        Sa(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var C4 = (function e(t) {
  function r(n) {
    return new hs(n, t);
  }
  return r.tension = function(n) {
    return e(+n);
  }, r;
})(0);
function ps(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
ps.prototype = {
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
        Sa(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var I4 = (function e(t) {
  function r(n) {
    return new ps(n, t);
  }
  return r.tension = function(n) {
    return e(+n);
  }, r;
})(0);
function ms(e, t, r) {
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
function Hp(e, t) {
  this._context = e, this._alpha = t;
}
Hp.prototype = {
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
        ms(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var M4 = (function e(t) {
  function r(n) {
    return t ? new Hp(n, t) : new vs(n, 0);
  }
  return r.alpha = function(n) {
    return e(+n);
  }, r;
})(0.5);
function Vp(e, t) {
  this._context = e, this._alpha = t;
}
Vp.prototype = {
  areaStart: yr,
  areaEnd: yr,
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
        ms(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var T4 = (function e(t) {
  function r(n) {
    return t ? new Vp(n, t) : new hs(n, 0);
  }
  return r.alpha = function(n) {
    return e(+n);
  }, r;
})(0.5);
function Yp(e, t) {
  this._context = e, this._alpha = t;
}
Yp.prototype = {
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
        ms(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
var D4 = (function e(t) {
  function r(n) {
    return t ? new Yp(n, t) : new ps(n, 0);
  }
  return r.alpha = function(n) {
    return e(+n);
  }, r;
})(0.5);
function Gp(e) {
  this._context = e;
}
Gp.prototype = {
  areaStart: yr,
  areaEnd: yr,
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
function Pw(e) {
  return new Gp(e);
}
function gf(e) {
  return e < 0 ? -1 : 1;
}
function bf(e, t, r) {
  var n = e._x1 - e._x0, i = t - e._x1, a = (e._y1 - e._y0) / (n || i < 0 && -0), o = (r - e._y1) / (i || n < 0 && -0), l = (a * i + o * n) / (n + i);
  return (gf(a) + gf(o)) * Math.min(Math.abs(a), Math.abs(o), 0.5 * Math.abs(l)) || 0;
}
function wf(e, t) {
  var r = e._x1 - e._x0;
  return r ? (3 * (e._y1 - e._y0) / r - t) / 2 : t;
}
function Cl(e, t, r) {
  var n = e._x0, i = e._y0, a = e._x1, o = e._y1, l = (a - n) / 3;
  e._context.bezierCurveTo(n + l, i + l * t, a - l, o - l * r, a, o);
}
function Ea(e) {
  this._context = e;
}
Ea.prototype = {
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
        Cl(this, this._t0, wf(this, this._t0));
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
          this._point = 3, Cl(this, wf(this, r = bf(this, e, t)), r);
          break;
        default:
          Cl(this, this._t0, r = bf(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = r;
    }
  }
};
function Xp(e) {
  this._context = new Zp(e);
}
(Xp.prototype = Object.create(Ea.prototype)).point = function(e, t) {
  Ea.prototype.point.call(this, t, e);
};
function Zp(e) {
  this._context = e;
}
Zp.prototype = {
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
function Ow(e) {
  return new Ea(e);
}
function Aw(e) {
  return new Xp(e);
}
function Qp(e) {
  this._context = e;
}
Qp.prototype = {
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
        for (var n = xf(e), i = xf(t), a = 0, o = 1; o < r; ++a, ++o) this._context.bezierCurveTo(n[0][a], i[0][a], n[1][a], i[1][a], e[o], t[o]);
    (this._line || this._line !== 0 && r === 1) && this._context.closePath(), this._line = 1 - this._line, this._x = this._y = null;
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
function xf(e) {
  var t, r = e.length - 1, n, i = new Array(r), a = new Array(r), o = new Array(r);
  for (i[0] = 0, a[0] = 2, o[0] = e[0] + 2 * e[1], t = 1; t < r - 1; ++t) i[t] = 1, a[t] = 4, o[t] = 4 * e[t] + 2 * e[t + 1];
  for (i[r - 1] = 2, a[r - 1] = 7, o[r - 1] = 8 * e[r - 1] + e[r], t = 1; t < r; ++t) n = i[t] / a[t - 1], a[t] -= n, o[t] -= n * o[t - 1];
  for (i[r - 1] = o[r - 1] / a[r - 1], t = r - 2; t >= 0; --t) i[t] = (o[t] - i[t + 1]) / a[t];
  for (a[r - 1] = (e[r] + i[r - 1]) / 2, t = 0; t < r - 1; ++t) a[t] = 2 * e[t + 1] - i[t + 1];
  return [i, a];
}
function Sw(e) {
  return new Qp(e);
}
function Io(e, t) {
  this._context = e, this._t = t;
}
Io.prototype = {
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
function Ew(e) {
  return new Io(e, 0.5);
}
function kw(e) {
  return new Io(e, 0);
}
function jw(e) {
  return new Io(e, 1);
}
function Rr(e, t) {
  if ((o = e.length) > 1)
    for (var r = 1, n, i, a = e[t[0]], o, l = a.length; r < o; ++r)
      for (i = a, a = e[t[r]], n = 0; n < l; ++n) a[n][1] += a[n][0] = isNaN(i[n][1]) ? i[n][0] : i[n][1];
}
function fu(e) {
  for (var t = e.length, r = new Array(t); --t >= 0; ) r[t] = t;
  return r;
}
function Cw(e, t) {
  return e[t];
}
function Iw(e) {
  const t = [];
  return t.key = e, t;
}
function Mw() {
  var e = re([]), t = fu, r = Rr, n = Cw;
  function i(a) {
    var o = Array.from(e.apply(this, arguments), Iw), l, u = o.length, s = -1, c;
    for (const f of a) for (l = 0, ++s; l < u; ++l) (o[l][s] = [0, +n(f, o[l].key, s, a)]).data = f;
    for (l = 0, c = ko(t(o)); l < u; ++l) o[c[l]].index = l;
    return r(o, c), o;
  }
  return i.keys = function(a) {
    return arguments.length ? (e = typeof a == "function" ? a : re(Array.from(a)), i) : e;
  }, i.value = function(a) {
    return arguments.length ? (n = typeof a == "function" ? a : re(+a), i) : n;
  }, i.order = function(a) {
    return arguments.length ? (t = a == null ? fu : typeof a == "function" ? a : re(Array.from(a)), i) : t;
  }, i.offset = function(a) {
    return arguments.length ? (r = a ?? Rr, i) : r;
  }, i;
}
function Tw(e, t) {
  if ((n = e.length) > 0) {
    for (var r, n, i = 0, a = e[0].length, o; i < a; ++i) {
      for (o = r = 0; r < n; ++r) o += e[r][i][1] || 0;
      if (o) for (r = 0; r < n; ++r) e[r][i][1] /= o;
    }
    Rr(e, t);
  }
}
function Dw(e, t) {
  if ((i = e.length) > 0) {
    for (var r = 0, n = e[t[0]], i, a = n.length; r < a; ++r) {
      for (var o = 0, l = 0; o < i; ++o) l += e[o][r][1] || 0;
      n[r][1] += n[r][0] = -l / 2;
    }
    Rr(e, t);
  }
}
function Nw(e, t) {
  if (!(!((o = e.length) > 0) || !((a = (i = e[t[0]]).length) > 0))) {
    for (var r = 0, n = 1, i, a, o; n < a; ++n) {
      for (var l = 0, u = 0, s = 0; l < o; ++l) {
        for (var c = e[t[l]], f = c[n][1] || 0, d = (f - (c[n - 1][1] || 0)) / 2, h = 0; h < l; ++h) {
          var p = e[t[h]], y = p[n][1] || 0, g = p[n - 1][1] || 0;
          d += y - g;
        }
        u += f, s += d * f;
      }
      i[n - 1][1] += i[n - 1][0] = r, u && (r -= s / u);
    }
    i[n - 1][1] += i[n - 1][0] = r, Rr(e, t);
  }
}
var $w = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r === "__proto__";
  }
  e.isUnsafeProperty = t;
})), Jp = /* @__PURE__ */ J(((e) => {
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
})), ys = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return typeof r == "string" || typeof r == "symbol" ? r : Object.is(r?.valueOf?.(), -0) ? "-0" : String(r);
  }
  e.toKey = t;
})), Lw = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    if (r == null) return "";
    if (typeof r == "string") return r;
    if (Array.isArray(r)) return r.map(t).join(",");
    const n = String(r);
    return n === "0" && Object.is(Number(r), -0) ? "-0" : n;
  }
  e.toString = t;
})), gs = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Lw(), r = ys();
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
})), bs = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = $w(), r = Jp(), n = ys(), i = gs();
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
})), Rw = /* @__PURE__ */ J(((e, t) => {
  t.exports = bs().get;
})), Br = /* @__PURE__ */ nt(Rw()), Bw = 4;
function dr(e) {
  var t = 10 ** (arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : Bw), r = Math.round(e * t) / t;
  return Object.is(r, -0) ? 0 : r;
}
function xe(e) {
  for (var t = arguments.length, r = new Array(t > 1 ? t - 1 : 0), n = 1; n < t; n++) r[n - 1] = arguments[n];
  return e.reduce((i, a, o) => {
    var l = r[o - 1];
    return typeof l == "string" ? i + l + a : l !== void 0 ? i + dr(l) + a : i + a;
  }, "");
}
var Ne = (e) => e === 0 ? 0 : e > 0 ? 1 : -1, _t = (e) => typeof e == "number" && e != +e, zr = (e) => typeof e == "string" && e.indexOf("%") === e.length - 1, Z = (e) => (typeof e == "number" || e instanceof Number) && !_t(e), Dt = (e) => Z(e) || typeof e == "string", zw = 0, ui = (e) => {
  var t = ++zw;
  return "".concat(e || "").concat(t);
}, Ue = function(t, r) {
  var n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 0, i = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : !1;
  if (!Z(t) && typeof t != "string") return n;
  var a;
  if (zr(t)) {
    if (r == null) return n;
    var o = t.indexOf("%");
    a = r * parseFloat(t.slice(0, o)) / 100;
  } else a = +t;
  return _t(a) && (a = n), i && r != null && a > r && (a = r), a;
}, em = (e) => {
  if (!Array.isArray(e)) return !1;
  for (var t = e.length, r = {}, n = 0; n < t; n++) if (!r[String(e[n])]) r[String(e[n])] = !0;
  else return !0;
  return !1;
};
function le(e, t, r) {
  return Z(e) && Z(t) ? dr(e + r * (t - e)) : t;
}
function tm(e, t, r) {
  if (!(!e || !e.length))
    return e.find((n) => n && (typeof t == "function" ? t(n) : (0, Br.default)(n, t)) === r);
}
var ve = (e) => e === null || typeof e > "u", Ai = (e) => ve(e) ? e : "".concat(e.charAt(0).toUpperCase()).concat(e.slice(1));
function Xe(e) {
  return e != null;
}
function Ot() {
}
var Fw = [
  "type",
  "size",
  "sizeType"
];
function du() {
  return du = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, du.apply(null, arguments);
}
function _f(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Pf(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? _f(Object(r), !0).forEach(function(n) {
      Kw(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : _f(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function Kw(e, t, r) {
  return (t = Ww(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function Ww(e) {
  var t = Uw(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function Uw(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function qw(e, t) {
  if (e == null) return {};
  var r, n, i = Hw(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function Hw(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var rm = {
  symbolCircle: ds,
  symbolCross: uw,
  symbolDiamond: cw,
  symbolSquare: fw,
  symbolStar: pw,
  symbolTriangle: mw,
  symbolWye: gw
}, Vw = Math.PI / 180, Yw = (e) => rm["symbol".concat(Ai(e))] || ds, Gw = (e, t, r) => {
  if (t === "area") return e;
  switch (r) {
    case "cross":
      return 5 * e * e / 9;
    case "diamond":
      return 0.5 * e * e / Math.sqrt(3);
    case "square":
      return e * e;
    case "star":
      var n = 18 * Vw;
      return 1.25 * e * e * (Math.tan(n) - Math.tan(n * 2) * Math.tan(n) ** 2);
    case "triangle":
      return Math.sqrt(3) * e * e / 4;
    case "wye":
      return (21 - 10 * Math.sqrt(3)) * e * e / 8;
    default:
      return Math.PI * e * e / 4;
  }
}, Xw = (e, t) => {
  rm["symbol".concat(Ai(e))] = t;
}, ws = (e) => {
  var { type: t = "circle", size: r = 64, sizeType: n = "area" } = e, i = Pf(Pf({}, qw(e, Fw)), {}, {
    type: t,
    size: r,
    sizeType: n
  }), a = "circle";
  typeof t == "string" && (a = t);
  var o = () => {
    var f = Yw(a), d = bw().type(f).size(Gw(r, n, a))();
    if (d !== null)
      return d;
  }, { className: l, cx: u, cy: s } = i, c = Oe(i);
  return Z(u) && Z(s) && Z(r) ? /* @__PURE__ */ v.createElement("path", du({}, c, {
    className: ne("recharts-symbols", l),
    transform: "translate(".concat(u, ", ").concat(s, ")"),
    d: o()
  })) : null;
};
ws.registerSymbol = Xw;
var nm = (e) => "radius" in e && "startAngle" in e && "endAngle" in e, xs = (e, t) => {
  if (!e || typeof e == "function" || typeof e == "boolean") return null;
  var r = e;
  if (/* @__PURE__ */ (0, v.isValidElement)(e) && (r = e.props), typeof r != "object" && typeof r != "function") return null;
  var n = {};
  return Object.keys(r).forEach((i) => {
    ss(i) && typeof r[i] == "function" && (n[i] = t || ((a) => r[i](r, a)));
  }), n;
}, Zw = (e, t, r) => (n) => (e(t, r, n), null), Vr = (e, t, r) => {
  if (e === null || typeof e != "object" && typeof e != "function") return null;
  var n = null;
  return Object.keys(e).forEach((i) => {
    var a = e[i];
    ss(i) && typeof a == "function" && (n || (n = {}), n[i] = Zw(a, t, r));
  }), n;
};
function Of(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Qw(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Of(Object(r), !0).forEach(function(n) {
      Jw(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Of(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function Jw(e, t, r) {
  return (t = ex(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function ex(e) {
  var t = tx(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function tx(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function me(e, t) {
  var r = Qw({}, e), n = t;
  return Object.keys(t).reduce((i, a) => (i[a] === void 0 && n[a] !== void 0 && (i[a] = n[a]), i), r);
}
function ka() {
  return ka = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, ka.apply(null, arguments);
}
function Af(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function im(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Af(Object(r), !0).forEach(function(n) {
      rx(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Af(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function rx(e, t, r) {
  return (t = nx(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function nx(e) {
  var t = ix(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function ix(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var lt = 32, ax = {
  align: "center",
  iconSize: 14,
  inactiveColor: "#ccc",
  layout: "horizontal",
  verticalAlign: "middle",
  labelStyle: {}
};
function ox(e) {
  if (typeof e == "object" && e !== null && "strokeDasharray" in e) return String(e.strokeDasharray);
}
function lx(e) {
  var { data: t, iconType: r, inactiveColor: n } = e, i = lt / 2, a = lt / 6, o = lt / 3, l = t.inactive ? n : t.color, u = r ?? t.type;
  if (u === "none") return null;
  if (u === "plainline") return /* @__PURE__ */ v.createElement("line", {
    strokeWidth: 4,
    fill: "none",
    stroke: l,
    strokeDasharray: ox(t.payload),
    x1: 0,
    y1: i,
    x2: lt,
    y2: i,
    className: "recharts-legend-icon"
  });
  if (u === "line") return /* @__PURE__ */ v.createElement("path", {
    strokeWidth: 4,
    fill: "none",
    stroke: l,
    d: "M0,".concat(i, "h").concat(o, `
            A`).concat(a, ",").concat(a, ",0,1,1,").concat(2 * o, ",").concat(i, `
            H`).concat(lt, "M").concat(2 * o, ",").concat(i, `
            A`).concat(a, ",").concat(a, ",0,1,1,").concat(o, ",").concat(i),
    className: "recharts-legend-icon"
  });
  if (u === "rect") return /* @__PURE__ */ v.createElement("path", {
    stroke: "none",
    fill: l,
    d: "M0,".concat(lt / 8, "h").concat(lt, "v").concat(lt * 3 / 4, "h").concat(-lt, "z"),
    className: "recharts-legend-icon"
  });
  if (/* @__PURE__ */ v.isValidElement(t.legendIcon)) {
    var s = im({}, t);
    return delete s.legendIcon, /* @__PURE__ */ v.cloneElement(t.legendIcon, s);
  }
  return /* @__PURE__ */ v.createElement(ws, {
    fill: l,
    cx: i,
    cy: i,
    size: lt,
    sizeType: "diameter",
    type: u
  });
}
function ux(e) {
  var { payload: t, iconSize: r, layout: n, formatter: i, inactiveColor: a, iconType: o, labelStyle: l } = e, u = {
    x: 0,
    y: 0,
    width: lt,
    height: lt
  }, s = {
    display: n === "horizontal" ? "inline-block" : "block",
    marginRight: 10
  }, c = {
    display: "inline-block",
    verticalAlign: "middle",
    marginRight: 4
  };
  return t.map((f, d) => {
    var h = f.formatter || i, p = ne({
      "recharts-legend-item": !0,
      ["legend-item-".concat(d)]: !0,
      inactive: f.inactive
    });
    if (f.type === "none") return null;
    var y = typeof l == "object" ? im({}, l) : {};
    y.color = f.inactive ? a : y.color || f.color;
    var g = h ? h(f.value, f, d) : f.value;
    return /* @__PURE__ */ v.createElement("li", ka({
      className: p,
      style: s,
      key: "legend-item-".concat(d)
    }, Vr(e, f, d)), /* @__PURE__ */ v.createElement(cs, {
      width: r,
      height: r,
      viewBox: u,
      style: c,
      "aria-label": "".concat(f.value, " legend icon")
    }, /* @__PURE__ */ v.createElement(lx, {
      data: f,
      iconType: o,
      inactiveColor: a
    })), /* @__PURE__ */ v.createElement("span", {
      className: "recharts-legend-item-text",
      style: y
    }, g));
  });
}
var sx = (e) => {
  var t = me(e, ax), { payload: r, layout: n, align: i } = t;
  if (!r || !r.length) return null;
  var a = {
    padding: 0,
    margin: 0,
    textAlign: n === "horizontal" ? i : "left"
  };
  return /* @__PURE__ */ v.createElement("ul", {
    className: "recharts-default-legend",
    style: a
  }, /* @__PURE__ */ v.createElement(ux, ka({}, t, { payload: r })));
}, cx = /* @__PURE__ */ J(((e) => {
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
})), Mo = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r;
  }
  e.identity = t;
})), fx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return Number.isSafeInteger(r) && r >= 0;
  }
  e.isLength = t;
})), _s = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = fx();
  function r(n) {
    return n != null && typeof n != "function" && t.isLength(n.length);
  }
  e.isArrayLike = r;
})), dx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return typeof r == "object" && r !== null;
  }
  e.isObjectLike = t;
})), vx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = _s(), r = dx();
  function n(i) {
    return r.isObjectLike(i) && t.isArrayLike(i);
  }
  e.isArrayLikeObject = n;
})), hx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = bs();
  function r(n) {
    return function(i) {
      return t.get(i, n);
    };
  }
  e.property = r;
})), am = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r !== null && (typeof r == "object" || typeof r == "function");
  }
  e.isObject = t;
})), om = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r == null || typeof r != "object" && typeof r != "function";
  }
  e.isPrimitive = t;
})), lm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n) {
    return r === n || Number.isNaN(r) && Number.isNaN(n);
  }
  e.eq = t;
})), px = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = am(), r = om(), n = lm();
  function i(c, f, d) {
    return typeof d != "function" ? i(c, f, () => {
    }) : a(c, f, function h(p, y, g, m, x, _) {
      const P = d(p, y, g, m, x, _);
      return P !== void 0 ? !!P : a(p, y, h, _);
    }, /* @__PURE__ */ new Map());
  }
  function a(c, f, d, h) {
    if (f === c) return !0;
    switch (typeof f) {
      case "object":
        return o(c, f, d, h);
      case "function":
        return Object.keys(f).length > 0 ? a(c, { ...f }, d, h) : n.eq(c, f);
      default:
        return t.isObject(c) ? typeof f == "string" ? f === "" : !0 : n.eq(c, f);
    }
  }
  function o(c, f, d, h) {
    if (f == null) return !0;
    if (Array.isArray(f)) return u(c, f, d, h);
    if (f instanceof Map) return l(c, f, d, h);
    if (f instanceof Set) return s(c, f, d, h);
    const p = Object.keys(f);
    if (c == null || r.isPrimitive(c)) return p.length === 0;
    if (p.length === 0) return !0;
    if (h?.has(f)) return h.get(f) === c;
    h?.set(f, c);
    try {
      for (let y = 0; y < p.length; y++) {
        const g = p[y];
        if (!r.isPrimitive(c) && !(g in c) || f[g] === void 0 && c[g] !== void 0 || f[g] === null && c[g] !== null || !d(c[g], f[g], g, c, f, h)) return !1;
      }
      return !0;
    } finally {
      h?.delete(f);
    }
  }
  function l(c, f, d, h) {
    if (f.size === 0) return !0;
    if (!(c instanceof Map)) return !1;
    for (const [p, y] of f.entries()) if (d(c.get(p), y, p, c, f, h) === !1) return !1;
    return !0;
  }
  function u(c, f, d, h) {
    if (f.length === 0) return !0;
    if (!Array.isArray(c)) return !1;
    const p = /* @__PURE__ */ new Set();
    for (let y = 0; y < f.length; y++) {
      const g = f[y];
      let m = !1;
      for (let x = 0; x < c.length; x++) {
        if (p.has(x)) continue;
        const _ = c[x];
        let P = !1;
        if (d(_, g, y, c, f, h) && (P = !0), P) {
          p.add(x), m = !0;
          break;
        }
      }
      if (!m) return !1;
    }
    return !0;
  }
  function s(c, f, d, h) {
    return f.size === 0 ? !0 : c instanceof Set ? u([...c], [...f], d, h) : !1;
  }
  e.isMatchWith = i, e.isSetMatch = s;
})), um = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = px();
  function r(n, i) {
    return t.isMatchWith(n, i, () => {
    });
  }
  e.isMatch = r;
})), mx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return Object.getOwnPropertySymbols(r).filter((n) => Object.prototype.propertyIsEnumerable.call(r, n));
  }
  e.getSymbols = t;
})), sm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r == null ? r === void 0 ? "[object Undefined]" : "[object Null]" : Object.prototype.toString.call(r);
  }
  e.getTag = t;
})), cm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = "[object RegExp]", r = "[object String]", n = "[object Number]", i = "[object Boolean]", a = "[object Arguments]", o = "[object Symbol]", l = "[object Date]", u = "[object Map]", s = "[object Set]", c = "[object Array]", f = "[object Function]", d = "[object ArrayBuffer]", h = "[object Object]", p = "[object Error]", y = "[object DataView]", g = "[object Uint8Array]", m = "[object Uint8ClampedArray]", x = "[object Uint16Array]", _ = "[object Uint32Array]", P = "[object BigUint64Array]", A = "[object Int8Array]", O = "[object Int16Array]", j = "[object Int32Array]", M = "[object BigInt64Array]", T = "[object Float32Array]", F = "[object Float64Array]";
  e.argumentsTag = a, e.arrayBufferTag = d, e.arrayTag = c, e.bigInt64ArrayTag = M, e.bigUint64ArrayTag = P, e.booleanTag = i, e.dataViewTag = y, e.dateTag = l, e.errorTag = p, e.float32ArrayTag = T, e.float64ArrayTag = F, e.functionTag = f, e.int16ArrayTag = O, e.int32ArrayTag = j, e.int8ArrayTag = A, e.mapTag = u, e.numberTag = n, e.objectTag = h, e.regexpTag = t, e.setTag = s, e.stringTag = r, e.symbolTag = o, e.uint16ArrayTag = x, e.uint32ArrayTag = _, e.uint8ArrayTag = g, e.uint8ClampedArrayTag = m;
})), yx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return ArrayBuffer.isView(r) && !(r instanceof DataView);
  }
  e.isTypedArray = t;
})), fm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = mx(), r = sm(), n = cm(), i = om(), a = yx();
  function o(c, f) {
    return l(c, void 0, c, /* @__PURE__ */ new Map(), f);
  }
  function l(c, f, d, h = /* @__PURE__ */ new Map(), p = void 0) {
    const y = p?.(c, f, d, h);
    if (y !== void 0) return y;
    if (i.isPrimitive(c)) return c;
    if (h.has(c)) return h.get(c);
    if (Array.isArray(c)) {
      const g = new Array(c.length);
      h.set(c, g);
      for (let m = 0; m < c.length; m++) g[m] = l(c[m], m, d, h, p);
      return Object.hasOwn(c, "index") && (g.index = c.index), Object.hasOwn(c, "input") && (g.input = c.input), g;
    }
    if (c instanceof Date) return new Date(c.getTime());
    if (c instanceof RegExp) {
      const g = new RegExp(c.source, c.flags);
      return g.lastIndex = c.lastIndex, g;
    }
    if (c instanceof Map) {
      const g = /* @__PURE__ */ new Map();
      h.set(c, g);
      for (const [m, x] of c) g.set(m, l(x, m, d, h, p));
      return g;
    }
    if (c instanceof Set) {
      const g = /* @__PURE__ */ new Set();
      h.set(c, g);
      for (const m of c) g.add(l(m, void 0, d, h, p));
      return g;
    }
    if (typeof Buffer < "u" && Buffer.isBuffer(c)) return c.subarray();
    if (a.isTypedArray(c)) {
      const g = new (Object.getPrototypeOf(c)).constructor(c.length);
      h.set(c, g);
      for (let m = 0; m < c.length; m++) g[m] = l(c[m], m, d, h, p);
      return g;
    }
    if (c instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && c instanceof SharedArrayBuffer) return c.slice(0);
    if (c instanceof DataView) {
      const g = new DataView(c.buffer.slice(0), c.byteOffset, c.byteLength);
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    if (typeof File < "u" && c instanceof File) {
      const g = new File([c], c.name, { type: c.type });
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    if (typeof Blob < "u" && c instanceof Blob) {
      const g = new Blob([c], { type: c.type });
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    if (c instanceof Error) {
      const g = new c.constructor();
      return h.set(c, g), g.message = c.message, g.name = c.name, g.stack = c.stack, g.cause = c.cause, u(g, c, d, h, p), g;
    }
    if (c instanceof Boolean) {
      const g = new Boolean(c.valueOf());
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    if (c instanceof Number) {
      const g = new Number(c.valueOf());
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    if (c instanceof String) {
      const g = new String(c.valueOf());
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    if (typeof c == "object" && s(c)) {
      const g = Object.create(Object.getPrototypeOf(c));
      return h.set(c, g), u(g, c, d, h, p), g;
    }
    return c;
  }
  function u(c, f, d = c, h, p) {
    const y = [...Object.keys(f), ...t.getSymbols(f)];
    for (let g = 0; g < y.length; g++) {
      const m = y[g], x = Object.getOwnPropertyDescriptor(c, m);
      (x == null || x.writable) && (c[m] = l(f[m], m, d, h, p));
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
})), gx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = fm();
  function r(n) {
    return t.cloneDeepWithImpl(n, void 0, n, /* @__PURE__ */ new Map(), void 0);
  }
  e.cloneDeep = r;
})), bx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = um(), r = gx();
  function n(i) {
    return i = r.cloneDeep(i), (a) => t.isMatch(a, i);
  }
  e.matches = n;
})), wx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = fm(), r = cm();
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
})), xx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = wx();
  function r(n) {
    return t.cloneDeepWith(n);
  }
  e.cloneDeep = r;
})), dm = /* @__PURE__ */ J(((e) => {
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
})), _x = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = sm();
  function r(n) {
    return n !== null && typeof n == "object" && t.getTag(n) === "[object Arguments]";
  }
  e.isArguments = r;
})), Px = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Jp(), r = dm(), n = _x(), i = gs();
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
})), Ox = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = um(), r = ys(), n = xx(), i = bs(), a = Px();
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
})), Ps = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Mo(), r = hx(), n = bx(), i = Ox();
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
})), Ax = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = cx(), r = Mo(), n = vx(), i = Ps();
  function a(o, l = r.identity) {
    return n.isArrayLikeObject(o) ? t.uniqBy(Array.from(o), i.iteratee(l)) : [];
  }
  e.uniqBy = a;
})), Sx = /* @__PURE__ */ J(((e, t) => {
  t.exports = Ax().uniqBy;
})), Sf = /* @__PURE__ */ nt(Sx());
function vm(e, t, r) {
  return t === !0 ? (0, Sf.default)(e, r) : typeof t == "function" ? (0, Sf.default)(e, t) : e;
}
var Os = /* @__PURE__ */ (0, v.createContext)(null), Ex = (e) => e, de = () => {
  var e = (0, v.useContext)(Os);
  return e ? e.store.dispatch : Ex;
}, ga = () => {
}, kx = () => ga, jx = (e, t) => e === t;
function G(e) {
  var t = (0, v.useContext)(Os), r = (0, v.useMemo)(() => t ? (n) => {
    if (n != null)
      return e(n);
  } : ga, [t, e]);
  return (0, K1.useSyncExternalStoreWithSelector)(t ? t.subscription.addNestedSub : kx, t ? t.store.getState : ga, t ? t.store.getState : ga, r, jx);
}
function Cx(e, t = `expected a function, instead received ${typeof e}`) {
  if (typeof e != "function") throw new TypeError(t);
}
function Ix(e, t = `expected an object, instead received ${typeof e}`) {
  if (typeof e != "object") throw new TypeError(t);
}
function Mx(e, t = "expected all items to be functions, instead received the following types: ") {
  if (!e.every((r) => typeof r == "function")) {
    const r = e.map((n) => typeof n == "function" ? `function ${n.name || "unnamed"}()` : typeof n).join(", ");
    throw new TypeError(`${t}[${r}]`);
  }
}
var Ef = (e) => Array.isArray(e) ? e : [e];
function Tx(e) {
  const t = Array.isArray(e[0]) ? e[0] : e;
  return Mx(t, "createSelector expects all input-selectors to be functions, but received the following types: "), t;
}
function Dx(e, t) {
  const r = [], { length: n } = e;
  for (let i = 0; i < n; i++) r.push(e[i].apply(null, t));
  return r;
}
var Nx = class {
  constructor(e) {
    this.value = e;
  }
  deref() {
    return this.value;
  }
}, $x = typeof WeakRef < "u" ? WeakRef : Nx, Lx = 0, kf = 1;
function ea() {
  return {
    s: Lx,
    v: void 0,
    o: null,
    p: null
  };
}
function hm(e, t = {}) {
  let r = ea();
  const { resultEqualityCheck: n } = t;
  let i, a = 0;
  function o() {
    let l = r;
    const { length: u } = arguments;
    for (let f = 0, d = u; f < d; f++) {
      const h = arguments[f];
      if (typeof h == "function" || typeof h == "object" && h !== null) {
        let p = l.o;
        p === null && (l.o = p = /* @__PURE__ */ new WeakMap());
        const y = p.get(h);
        y === void 0 ? (l = ea(), p.set(h, l)) : l = y;
      } else {
        let p = l.p;
        p === null && (l.p = p = /* @__PURE__ */ new Map());
        const y = p.get(h);
        y === void 0 ? (l = ea(), p.set(h, l)) : l = y;
      }
    }
    const s = l;
    let c;
    if (l.s === kf) c = l.v;
    else if (c = e.apply(null, arguments), a++, n) {
      const f = i?.deref?.() ?? i;
      f != null && n(f, c) && (c = f, a !== 0 && a--), i = typeof c == "object" && c !== null || typeof c == "function" ? new $x(c) : c;
    }
    return s.s = kf, s.v = c, c;
  }
  return o.clearCache = () => {
    r = ea(), o.resetResultsCount();
  }, o.resultsCount = () => a, o.resetResultsCount = () => {
    a = 0;
  }, o;
}
function Rx(e, ...t) {
  const r = typeof e == "function" ? {
    memoize: e,
    memoizeOptions: t
  } : e, n = (...i) => {
    let a = 0, o = 0, l, u = {}, s = i.pop();
    typeof s == "object" && (u = s, s = i.pop()), Cx(s, `createSelector expects an output function after the inputs, but received: [${typeof s}]`);
    const { memoize: c, memoizeOptions: f = [], argsMemoize: d = hm, argsMemoizeOptions: h = [], devModeChecks: p = {} } = {
      ...r,
      ...u
    }, y = Ef(f), g = Ef(h), m = Tx(i), x = c(function() {
      return a++, s.apply(null, arguments);
    }, ...y), _ = d(function() {
      o++;
      const A = Dx(m, arguments);
      return l = x.apply(null, A), l;
    }, ...g);
    return Object.assign(_, {
      resultFunc: s,
      memoizedResultFunc: x,
      dependencies: m,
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
var I = /* @__PURE__ */ Rx(hm), Bx = Object.assign((e, t = I) => {
  Ix(e, `createStructuredSelector expects first argument to be an object where each property is a selector, instead received a ${typeof e}`);
  const r = Object.keys(e);
  return t(r.map((n) => e[n]), (...n) => n.reduce((i, a, o) => (i[r[o]] = a, i), {}));
}, { withTypes: () => Bx }), zx = /* @__PURE__ */ J(((e) => {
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
})), pm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return typeof r == "symbol" || r instanceof Symbol;
  }
  e.isSymbol = t;
})), Fx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = pm(), r = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, n = /^\w*$/;
  function i(a, o) {
    return Array.isArray(a) ? !1 : typeof a == "number" || typeof a == "boolean" || a == null || t.isSymbol(a) ? !0 : typeof a == "string" && (n.test(a) || !r.test(a)) || o != null && Object.hasOwn(o, a);
  }
  e.isKey = i;
})), Kx = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = zx(), r = Fx(), n = gs();
  function i(a, o, l, u) {
    if (a == null) return [];
    l = u ? void 0 : l, Array.isArray(a) || (a = Object.values(a)), Array.isArray(o) || (o = o == null ? [null] : [o]), o.length === 0 && (o = [null]), Array.isArray(l) || (l = l == null ? [] : [l]), l = l.map((d) => String(d));
    const s = (d, h) => {
      let p = d;
      for (let y = 0; y < h.length && p != null; ++y) p = p[h[y]];
      return p;
    }, c = (d, h) => h == null || d == null ? h : typeof d == "object" && "key" in d ? Object.hasOwn(h, d.key) ? h[d.key] : s(h, d.path) : typeof d == "function" ? d(h) : Array.isArray(d) ? s(h, d) : typeof h == "object" ? h[d] : h, f = o.map((d) => (Array.isArray(d) && d.length === 1 && (d = d[0]), d == null || typeof d == "function" || Array.isArray(d) || r.isKey(d) ? d : {
      key: d,
      path: n.toPath(d)
    }));
    return a.map((d) => ({
      original: d,
      criteria: f.map((h) => c(h, d))
    })).slice().sort((d, h) => {
      for (let p = 0; p < f.length; p++) {
        const y = t.compareValues(d.criteria[p], h.criteria[p], l[p]);
        if (y !== 0) return y;
      }
      return 0;
    }).map((d) => d.original);
  }
  e.orderBy = i;
})), Wx = /* @__PURE__ */ J(((e) => {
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
})), mm = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = dm(), r = _s(), n = am(), i = lm();
  function a(o, l, u) {
    return n.isObject(u) && (typeof l == "number" && r.isArrayLike(u) && t.isIndex(l) && l < u.length || typeof l == "string" && l in u) ? i.eq(u[l], o) : !1;
  }
  e.isIterateeCall = a;
})), Ux = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = Kx(), r = Wx(), n = mm();
  function i(a, ...o) {
    const l = o.length;
    return l > 1 && n.isIterateeCall(a, o[0], o[1]) ? o = [] : l > 2 && n.isIterateeCall(o[0], o[1], o[2]) && (o = [o[0]]), t.orderBy(a, r.flatten(o), ["asc"]);
  }
  e.sortBy = i;
})), qx = /* @__PURE__ */ J(((e, t) => {
  t.exports = Ux().sortBy;
})), To = /* @__PURE__ */ nt(qx()), ym = (e) => e.legend.settings, Hx = (e) => e.legend.size, Vx = (e) => e.legend.payload, Yx = I([Vx, ym], (e, t) => {
  var { itemSorter: r } = t, n = e.flat(1);
  return r ? (0, To.default)(n, r) : n;
});
function Gx() {
  return G(Yx);
}
var ta = 1;
function gm() {
  var e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], [t, r] = (0, v.useState)({
    height: 0,
    left: 0,
    top: 0,
    width: 0
  });
  return [t, (0, v.useCallback)((n) => {
    if (n != null) {
      var i = n.getBoundingClientRect(), a = {
        height: i.height,
        left: i.left,
        top: i.top,
        width: i.width
      };
      (Math.abs(a.height - t.height) > ta || Math.abs(a.left - t.left) > ta || Math.abs(a.top - t.top) > ta || Math.abs(a.width - t.width) > ta) && r({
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
function Re(e) {
  return `Minified Redux error #${e}; visit https://redux.js.org/Errors?code=${e} for the full message or use the non-minified dev environment for full errors. `;
}
var jf = typeof Symbol == "function" && Symbol.observable || "@@observable", Il = () => Math.random().toString(36).substring(7).split("").join("."), ja = {
  INIT: `@@redux/INIT${/* @__PURE__ */ Il()}`,
  REPLACE: `@@redux/REPLACE${/* @__PURE__ */ Il()}`,
  PROBE_UNKNOWN_ACTION: () => `@@redux/PROBE_UNKNOWN_ACTION${Il()}`
};
function As(e) {
  if (typeof e != "object" || e === null) return !1;
  let t = e;
  for (; Object.getPrototypeOf(t) !== null; ) t = Object.getPrototypeOf(t);
  return Object.getPrototypeOf(e) === t || Object.getPrototypeOf(e) === null;
}
function bm(e, t, r) {
  if (typeof e != "function") throw new Error(Re(2));
  if (typeof t == "function" && typeof r == "function" || typeof r == "function" && typeof arguments[3] == "function") throw new Error(Re(0));
  if (typeof t == "function" && typeof r > "u" && (r = t, t = void 0), typeof r < "u") {
    if (typeof r != "function") throw new Error(Re(1));
    return r(bm)(e, t);
  }
  let n = e, i = t, a = /* @__PURE__ */ new Map(), o = a, l = 0, u = !1;
  function s() {
    o === a && (o = /* @__PURE__ */ new Map(), a.forEach((y, g) => {
      o.set(g, y);
    }));
  }
  function c() {
    if (u) throw new Error(Re(3));
    return i;
  }
  function f(y) {
    if (typeof y != "function") throw new Error(Re(4));
    if (u) throw new Error(Re(5));
    let g = !0;
    s();
    const m = l++;
    return o.set(m, y), function() {
      if (g) {
        if (u) throw new Error(Re(6));
        g = !1, s(), o.delete(m), a = null;
      }
    };
  }
  function d(y) {
    if (!As(y)) throw new Error(Re(7));
    if (typeof y.type > "u") throw new Error(Re(8));
    if (typeof y.type != "string") throw new Error(Re(17));
    if (u) throw new Error(Re(9));
    try {
      u = !0, i = n(i, y);
    } finally {
      u = !1;
    }
    return (a = o).forEach((g) => {
      g();
    }), y;
  }
  function h(y) {
    if (typeof y != "function") throw new Error(Re(10));
    n = y, d({ type: ja.REPLACE });
  }
  function p() {
    const y = f;
    return {
      subscribe(g) {
        if (typeof g != "object" || g === null) throw new Error(Re(11));
        function m() {
          const x = g;
          x.next && x.next(c());
        }
        return m(), { unsubscribe: y(m) };
      },
      [jf]() {
        return this;
      }
    };
  }
  return d({ type: ja.INIT }), {
    dispatch: d,
    subscribe: f,
    getState: c,
    replaceReducer: h,
    [jf]: p
  };
}
function Xx(e) {
  Object.keys(e).forEach((t) => {
    const r = e[t];
    if (typeof r(void 0, { type: ja.INIT }) > "u") throw new Error(Re(12));
    if (typeof r(void 0, { type: ja.PROBE_UNKNOWN_ACTION() }) > "u") throw new Error(Re(13));
  });
}
function wm(e) {
  const t = Object.keys(e), r = {};
  for (let a = 0; a < t.length; a++) {
    const o = t[a];
    typeof e[o] == "function" && (r[o] = e[o]);
  }
  const n = Object.keys(r);
  let i;
  try {
    Xx(r);
  } catch (a) {
    i = a;
  }
  return function(o = {}, l) {
    if (i) throw i;
    let u = !1;
    const s = {};
    for (let c = 0; c < n.length; c++) {
      const f = n[c], d = r[f], h = o[f], p = d(h, l);
      if (typeof p > "u")
        throw l && l.type, new Error(Re(14));
      s[f] = p, u = u || p !== h;
    }
    return u = u || n.length !== Object.keys(o).length, u ? s : o;
  };
}
function Ca(...e) {
  return e.length === 0 ? (t) => t : e.length === 1 ? e[0] : e.reduce((t, r) => (...n) => t(r(...n)));
}
function Zx(...e) {
  return (t) => (r, n) => {
    const i = t(r, n);
    let a = () => {
      throw new Error(Re(15));
    };
    const o = {
      getState: i.getState,
      dispatch: (l, ...u) => a(l, ...u)
    };
    return a = Ca(...e.map((l) => l(o)))(i.dispatch), {
      ...i,
      dispatch: a
    };
  };
}
function xm(e) {
  return As(e) && "type" in e && typeof e.type == "string";
}
var _m = /* @__PURE__ */ Symbol.for("immer-nothing"), Cf = /* @__PURE__ */ Symbol.for("immer-draftable"), Ye = /* @__PURE__ */ Symbol.for("immer-state");
function yt(e, ...t) {
  throw new Error(`[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`);
}
var Qe = Object, _n = Qe.getPrototypeOf, Ia = "constructor", Do = "prototype", vu = "configurable", Ma = "enumerable", ba = "writable", si = "value", Qt = (e) => !!e && !!e[Ye];
function Pt(e) {
  return e ? Pm(e) || $o(e) || !!e[Cf] || !!e[Ia]?.[Cf] || Lo(e) || Ro(e) : !1;
}
var Qx = Qe[Do][Ia].toString(), If = /* @__PURE__ */ new WeakMap();
function Pm(e) {
  if (!e || !Ss(e)) return !1;
  const t = _n(e);
  if (t === null || t === Qe[Do]) return !0;
  const r = Qe.hasOwnProperty.call(t, Ia) && t[Ia];
  if (r === Object) return !0;
  if (!cn(r)) return !1;
  let n = If.get(r);
  return n === void 0 && (n = Function.toString.call(r), If.set(r, n)), n === Qx;
}
function No(e, t, r = !0) {
  Si(e) === 0 ? (r ? Reflect.ownKeys(e) : Qe.keys(e)).forEach((n) => {
    t(n, e[n], e);
  }) : e.forEach((n, i) => t(i, n, e));
}
function Si(e) {
  const t = e[Ye];
  return t ? t.type_ : $o(e) ? 1 : Lo(e) ? 2 : Ro(e) ? 3 : 0;
}
var Mf = (e, t, r = Si(e)) => r === 2 ? e.has(t) : Qe[Do].hasOwnProperty.call(e, t), hu = (e, t, r = Si(e)) => r === 2 ? e.get(t) : e[t], Ta = (e, t, r, n = Si(e)) => {
  n === 2 ? e.set(t, r) : n === 3 ? e.add(r) : e[t] = r;
};
function Jx(e, t) {
  return e === t ? e !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
var $o = Array.isArray, Lo = (e) => e instanceof Map, Ro = (e) => e instanceof Set, Ss = (e) => typeof e == "object", cn = (e) => typeof e == "function", Ml = (e) => typeof e == "boolean";
function e_(e) {
  const t = +e;
  return Number.isInteger(t) && String(t) === e;
}
var qt = (e) => e.copy_ || e.base_, Es = (e) => e.modified_ ? e.copy_ : e.base_;
function pu(e, t) {
  if (Lo(e)) return new Map(e);
  if (Ro(e)) return new Set(e);
  if ($o(e)) return Array[Do].slice.call(e);
  const r = Pm(e);
  if (t === !0 || t === "class_only" && !r) {
    const n = Qe.getOwnPropertyDescriptors(e);
    delete n[Ye];
    let i = Reflect.ownKeys(n);
    for (let a = 0; a < i.length; a++) {
      const o = i[a], l = n[o];
      l[ba] === !1 && (l[ba] = !0, l[vu] = !0), (l.get || l.set) && (n[o] = {
        [vu]: !0,
        [ba]: !0,
        [Ma]: l[Ma],
        [si]: e[o]
      });
    }
    return Qe.create(_n(e), n);
  } else {
    const n = _n(e);
    if (n !== null && r) return { ...e };
    const i = Qe.create(n);
    return Qe.assign(i, e);
  }
}
function ks(e, t = !1) {
  return Bo(e) || Qt(e) || !Pt(e) || (Si(e) > 1 && Qe.defineProperties(e, {
    set: ra,
    add: ra,
    clear: ra,
    delete: ra
  }), Qe.freeze(e), t && No(e, (r, n) => {
    ks(n, !0);
  }, !1)), e;
}
function t_() {
  yt(2);
}
var ra = { [si]: t_ };
function Bo(e) {
  return e === null || !Ss(e) ? !0 : Qe.isFrozen(e);
}
var Da = "MapSet", mu = "Patches", Tf = "ArrayMethods", Om = {};
function Fr(e) {
  const t = Om[e];
  return t || yt(0, e), t;
}
var Df = (e) => !!Om[e], ci, Am = () => ci, r_ = (e, t) => ({
  drafts_: [],
  parent_: e,
  immer_: t,
  canAutoFreeze_: !0,
  unfinalizedDrafts_: 0,
  handledSet_: /* @__PURE__ */ new Set(),
  processedForPatches_: /* @__PURE__ */ new Set(),
  mapSetPlugin_: Df(Da) ? Fr(Da) : void 0,
  arrayMethodsPlugin_: Df(Tf) ? Fr(Tf) : void 0
});
function Nf(e, t) {
  t && (e.patchPlugin_ = Fr(mu), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function yu(e) {
  gu(e), e.drafts_.forEach(n_), e.drafts_ = null;
}
function gu(e) {
  e === ci && (ci = e.parent_);
}
var $f = (e) => ci = r_(ci, e);
function n_(e) {
  const t = e[Ye];
  t.type_ === 0 || t.type_ === 1 ? t.revoke_() : t.revoked_ = !0;
}
function Lf(e, t) {
  t.unfinalizedDrafts_ = t.drafts_.length;
  const r = t.drafts_[0];
  if (e !== void 0 && e !== r) {
    r[Ye].modified_ && (yu(t), yt(4)), Pt(e) && (e = Rf(t, e));
    const { patchPlugin_: n } = t;
    n && n.generateReplacementPatches_(r[Ye].base_, e, t);
  } else e = Rf(t, r);
  return i_(t, e, !0), yu(t), t.patches_ && t.patchListener_(t.patches_, t.inversePatches_), e !== _m ? e : void 0;
}
function Rf(e, t) {
  if (Bo(t)) return t;
  const r = t[Ye];
  if (!r) return Na(t, e.handledSet_, e);
  if (!zo(r, e)) return t;
  if (!r.modified_) return r.base_;
  if (!r.finalized_) {
    const { callbacks_: n } = r;
    if (n) for (; n.length > 0; ) n.pop()(e);
    km(r, e);
  }
  return r.copy_;
}
function i_(e, t, r = !1) {
  !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_ && ks(t, r);
}
function Sm(e) {
  e.finalized_ = !0, e.scope_.unfinalizedDrafts_--;
}
var zo = (e, t) => e.scope_ === t, a_ = [];
function Em(e, t, r, n) {
  const i = qt(e), a = e.type_;
  if (n !== void 0 && hu(i, n, a) === t) {
    Ta(i, n, r, a);
    return;
  }
  if (!e.draftLocations_) {
    const l = e.draftLocations_ = /* @__PURE__ */ new Map();
    No(i, (u, s) => {
      if (Qt(s)) {
        const c = l.get(s) || [];
        c.push(u), l.set(s, c);
      }
    });
  }
  const o = e.draftLocations_.get(t) ?? a_;
  for (const l of o) Ta(i, l, r, a);
}
function o_(e, t, r) {
  e.callbacks_.push(function(i) {
    const a = t;
    if (!a || !zo(a, i)) return;
    i.mapSetPlugin_?.fixSetContents(a);
    const o = Es(a);
    Em(e, a.draft_ ?? a, o, r), km(a, i);
  });
}
function km(e, t) {
  if (e.modified_ && !e.finalized_ && (e.type_ === 3 || e.type_ === 1 && e.allIndicesReassigned_ || (e.assigned_?.size ?? 0) > 0)) {
    const { patchPlugin_: r } = t;
    if (r) {
      const n = r.getPath(e);
      n && r.generatePatches_(e, n, t);
    }
    Sm(e);
  }
}
function l_(e, t, r) {
  const { scope_: n } = e;
  if (Qt(r)) {
    const i = r[Ye];
    zo(i, n) && i.callbacks_.push(function() {
      wa(e), Em(e, r, Es(i), t);
    });
  } else Pt(r) && e.callbacks_.push(function() {
    const a = qt(e);
    e.type_ === 3 ? a.has(r) && Na(r, n.handledSet_, n) : hu(a, t, e.type_) === r && n.drafts_.length > 1 && (e.assigned_.get(t) ?? !1) === !0 && e.copy_ && Na(hu(e.copy_, t, e.type_), n.handledSet_, n);
  });
}
function Na(e, t, r) {
  return !r.immer_.autoFreeze_ && r.unfinalizedDrafts_ < 1 || Qt(e) || t.has(e) || !Pt(e) || Bo(e) || (t.add(e), No(e, (n, i) => {
    if (Qt(i)) {
      const a = i[Ye];
      zo(a, r) && (Ta(e, n, Es(a), e.type_), Sm(a));
    } else Pt(i) && Na(i, t, r);
  })), e;
}
function u_(e, t) {
  const r = $o(e), n = {
    type_: r ? 1 : 0,
    scope_: t ? t.scope_ : Am(),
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
  let i = n, a = $a;
  r && (i = [n], a = fi);
  const { revoke: o, proxy: l } = Proxy.revocable(i, a);
  return n.draft_ = l, n.revoke_ = o, [l, n];
}
var $a = {
  get(e, t) {
    if (t === Ye) return e;
    let r = e.scope_.arrayMethodsPlugin_;
    const n = e.type_ === 1 && typeof t == "string";
    if (n && r?.isArrayOperationMethod(t))
      return r.createMethodInterceptor(e, t);
    const i = qt(e);
    if (!Mf(i, t, e.type_)) return s_(e, i, t);
    const a = i[t];
    if (e.finalized_ || !Pt(a) || n && e.operationMethod && r?.isMutatingArrayMethod(e.operationMethod) && e_(t)) return a;
    if (a === Tl(e.base_, t)) {
      wa(e);
      const o = e.type_ === 1 ? +t : t, l = wu(e.scope_, a, e, o);
      return e.copy_[o] = l;
    }
    return a;
  },
  has(e, t) {
    return t in qt(e);
  },
  ownKeys(e) {
    return Reflect.ownKeys(qt(e));
  },
  set(e, t, r) {
    const n = jm(qt(e), t);
    if (n?.set)
      return n.set.call(e.draft_, r), !0;
    if (!e.modified_) {
      const i = Tl(qt(e), t), a = i?.[Ye];
      if (a && a.base_ === r)
        return e.copy_[t] = r, e.assigned_.set(t, !1), !0;
      if (Jx(r, i) && (r !== void 0 || Mf(e.base_, t, e.type_))) return !0;
      wa(e), bu(e);
    }
    return e.copy_[t] === r && (r !== void 0 || t in e.copy_) || Number.isNaN(r) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = r, e.assigned_.set(t, !0), l_(e, t, r)), !0;
  },
  deleteProperty(e, t) {
    return wa(e), Tl(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_.set(t, !1), bu(e)) : e.assigned_.delete(t), e.copy_ && delete e.copy_[t], !0;
  },
  getOwnPropertyDescriptor(e, t) {
    const r = qt(e), n = Reflect.getOwnPropertyDescriptor(r, t);
    return n && {
      [ba]: !0,
      [vu]: e.type_ !== 1 || t !== "length",
      [Ma]: n[Ma],
      [si]: r[t]
    };
  },
  defineProperty() {
    yt(11);
  },
  getPrototypeOf(e) {
    return _n(e.base_);
  },
  setPrototypeOf() {
    yt(12);
  }
}, fi = {};
for (let e in $a) {
  let t = $a[e];
  fi[e] = function() {
    const r = arguments;
    return r[0] = r[0][0], t.apply(this, r);
  };
}
fi.deleteProperty = function(e, t) {
  return fi.set.call(this, e, t, void 0);
};
fi.set = function(e, t, r) {
  return $a.set.call(this, e[0], t, r, e[0]);
};
function Tl(e, t) {
  const r = e[Ye];
  return (r ? qt(r) : e)[t];
}
function s_(e, t, r) {
  const n = jm(t, r);
  return n ? si in n ? n[si] : n.get?.call(e.draft_) : void 0;
}
function jm(e, t) {
  if (!(t in e)) return;
  let r = _n(e);
  for (; r; ) {
    const n = Object.getOwnPropertyDescriptor(r, t);
    if (n) return n;
    r = _n(r);
  }
}
function bu(e) {
  e.modified_ || (e.modified_ = !0, e.parent_ && bu(e.parent_));
}
function wa(e) {
  e.copy_ || (e.assigned_ = /* @__PURE__ */ new Map(), e.copy_ = pu(e.base_, e.scope_.immer_.useStrictShallowCopy_));
}
var c_ = class {
  constructor(e) {
    this.autoFreeze_ = !0, this.useStrictShallowCopy_ = !1, this.useStrictIteration_ = !1, this.produce = (t, r, n) => {
      if (cn(t) && !cn(r)) {
        const a = r;
        r = t;
        const o = this;
        return function(u = a, ...s) {
          return o.produce(u, (c) => r.call(this, c, ...s));
        };
      }
      cn(r) || yt(6), n !== void 0 && !cn(n) && yt(7);
      let i;
      if (Pt(t)) {
        const a = $f(this), o = wu(a, t, void 0);
        let l = !0;
        try {
          i = r(o), l = !1;
        } finally {
          l ? yu(a) : gu(a);
        }
        return Nf(a, n), Lf(i, a);
      } else if (!t || !Ss(t)) {
        if (i = r(t), i === void 0 && (i = t), i === _m && (i = void 0), this.autoFreeze_ && ks(i, !0), n) {
          const a = [], o = [];
          Fr(mu).generateReplacementPatches_(t, i, {
            patches_: a,
            inversePatches_: o
          }), n(a, o);
        }
        return i;
      } else yt(1, t);
    }, this.produceWithPatches = (t, r) => {
      if (cn(t)) return (a, ...o) => this.produceWithPatches(a, (l) => t(l, ...o));
      let n, i;
      return [
        this.produce(t, r, (a, o) => {
          n = a, i = o;
        }),
        n,
        i
      ];
    }, Ml(e?.autoFreeze) && this.setAutoFreeze(e.autoFreeze), Ml(e?.useStrictShallowCopy) && this.setUseStrictShallowCopy(e.useStrictShallowCopy), Ml(e?.useStrictIteration) && this.setUseStrictIteration(e.useStrictIteration);
  }
  createDraft(e) {
    Pt(e) || yt(8), Qt(e) && (e = st(e));
    const t = $f(this), r = wu(t, e, void 0);
    return r[Ye].isManual_ = !0, gu(t), r;
  }
  finishDraft(e, t) {
    const r = e && e[Ye];
    (!r || !r.isManual_) && yt(9);
    const { scope_: n } = r;
    return Nf(n, t), Lf(void 0, n);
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
    const n = Fr(mu).applyPatches_;
    return Qt(e) ? n(e, t) : this.produce(e, (i) => n(i, t));
  }
};
function wu(e, t, r, n) {
  const [i, a] = Lo(t) ? Fr(Da).proxyMap_(t, r) : Ro(t) ? Fr(Da).proxySet_(t, r) : u_(t, r);
  return (r?.scope_ ?? Am()).drafts_.push(i), a.callbacks_ = r?.callbacks_ ?? [], a.key_ = n, r && n !== void 0 ? o_(r, a, n) : a.callbacks_.push(function(l) {
    l.mapSetPlugin_?.fixSetContents(a);
    const { patchPlugin_: u } = l;
    a.modified_ && u && u.generatePatches_(a, [], l);
  }), i;
}
function st(e) {
  return Qt(e) || yt(10, e), Cm(e);
}
function Cm(e) {
  if (!Pt(e) || Bo(e)) return e;
  const t = e[Ye];
  let r, n = !0;
  if (t) {
    if (!t.modified_) return t.base_;
    t.finalized_ = !0, r = pu(e, t.scope_.immer_.useStrictShallowCopy_), n = t.scope_.immer_.shouldUseStrictIteration();
  } else r = pu(e, !0);
  return No(r, (i, a) => {
    Ta(r, i, Cm(a));
  }, n), t && (t.finalized_ = !1), r;
}
var f_ = new c_(), Im = f_.produce;
function Mm(e) {
  return ({ dispatch: r, getState: n }) => (i) => (a) => typeof a == "function" ? a(r, n, e) : i(a);
}
var d_ = Mm(), v_ = Mm, h_ = typeof window < "u" && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ : function() {
  if (arguments.length !== 0)
    return typeof arguments[0] == "object" ? Ca : Ca.apply(null, arguments);
};
typeof window < "u" && window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__;
function et(e, t) {
  function r(...n) {
    if (t) {
      let i = t(...n);
      if (!i) throw new Error(Je(0));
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
  return r.toString = () => `${e}`, r.type = e, r.match = (n) => xm(n) && n.type === e, r;
}
var Tm = class ri extends Array {
  constructor(...t) {
    super(...t), Object.setPrototypeOf(this, ri.prototype);
  }
  static get [Symbol.species]() {
    return ri;
  }
  concat(...t) {
    return super.concat.apply(this, t);
  }
  prepend(...t) {
    return t.length === 1 && Array.isArray(t[0]) ? new ri(...t[0].concat(this)) : new ri(...t.concat(this));
  }
};
function Bf(e) {
  return Pt(e) ? Im(e, () => {
  }) : e;
}
function na(e, t, r) {
  return e.has(t) ? e.get(t) : e.set(t, r(t)).get(t);
}
function p_(e) {
  return typeof e == "boolean";
}
var m_ = () => function(t) {
  const { thunk: r = !0, immutableCheck: n = !0, serializableCheck: i = !0, actionCreatorCheck: a = !0 } = t ?? {};
  let o = new Tm();
  return r && (p_(r) ? o.push(d_) : o.push(v_(r.extraArgument))), o;
}, Dm = "RTK_autoBatch", ye = () => (e) => ({
  payload: e,
  meta: { [Dm]: !0 }
}), zf = (e) => (t) => {
  setTimeout(t, e);
}, Nm = (e = { type: "raf" }) => (t) => (...r) => {
  const n = t(...r);
  let i = !0, a = !1, o = !1;
  const l = /* @__PURE__ */ new Set(), u = e.type === "tick" ? queueMicrotask : e.type === "raf" ? typeof window < "u" && window.requestAnimationFrame ? window.requestAnimationFrame : zf(10) : e.type === "callback" ? e.queueNotification : zf(e.timeout), s = () => {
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
        return i = !c?.meta?.[Dm], a = !i, a && (o || (o = !0, u(s))), n.dispatch(c);
      } finally {
        i = !0;
      }
    }
  });
}, y_ = (e) => function(r) {
  const { autoBatch: n = !0 } = r ?? {};
  let i = new Tm(e);
  return n && i.push(Nm(typeof n == "object" ? n : void 0)), i;
};
function g_(e) {
  const t = m_(), { reducer: r = void 0, middleware: n, devTools: i = !0, duplicateMiddlewareCheck: a = !0, preloadedState: o = void 0, enhancers: l = void 0 } = e || {};
  let u;
  if (typeof r == "function") u = r;
  else if (As(r)) u = wm(r);
  else throw new Error(Je(1));
  let s;
  typeof n == "function" ? s = n(t) : s = t();
  let c = Ca;
  i && (c = h_({
    trace: !1,
    ...typeof i == "object" && i
  }));
  const f = y_(Zx(...s));
  let d = typeof l == "function" ? l(f) : f();
  const h = c(...d);
  return bm(u, o, h);
}
function $m(e) {
  const t = {}, r = [];
  let n;
  const i = {
    addCase(a, o) {
      const l = typeof a == "string" ? a : a.type;
      if (!l) throw new Error(Je(28));
      if (l in t) throw new Error(Je(29));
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
function b_(e) {
  return typeof e == "function";
}
function w_(e, t) {
  let [r, n, i] = $m(t), a;
  if (b_(e)) a = () => Bf(e());
  else {
    const l = Bf(e);
    a = () => l;
  }
  function o(l = a(), u) {
    let s = [r[u.type], ...n.filter(({ matcher: c }) => c(u)).map(({ reducer: c }) => c)];
    return s.filter((c) => !!c).length === 0 && (s = [i]), s.reduce((c, f) => {
      if (f) if (Qt(c)) {
        const d = f(c, u);
        return d === void 0 ? c : d;
      } else {
        if (Pt(c))
          return Im(c, (d) => f(d, u));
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
var x_ = "ModuleSymbhasOwnPr-0123456789ABCDEFGHNRVfgctiUvz_KqYTJkLxpZXIjQW", __ = (e = 21) => {
  let t = "", r = e;
  for (; r--; ) t += x_[Math.random() * 64 | 0];
  return t;
}, P_ = /* @__PURE__ */ Symbol.for("rtk-slice-createasyncthunk");
function O_(e, t) {
  return `${e}/${t}`;
}
function A_({ creators: e } = {}) {
  const t = e?.asyncThunk?.[P_];
  return function(n) {
    const { name: i, reducerPath: a = i } = n;
    if (!i) throw new Error(Je(11));
    const o = (typeof n.reducers == "function" ? n.reducers(E_()) : n.reducers) || {}, l = Object.keys(o), u = {
      sliceCaseReducersByName: {},
      sliceCaseReducersByType: {},
      actionCreators: {},
      sliceMatchers: []
    }, s = {
      addCase(_, P) {
        const A = typeof _ == "string" ? _ : _.type;
        if (!A) throw new Error(Je(12));
        if (A in u.sliceCaseReducersByType) throw new Error(Je(13));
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
        type: O_(i, _),
        createNotation: typeof n.reducers == "function"
      };
      j_(P) ? I_(A, P, s, t) : k_(A, P, s);
    });
    function c() {
      const [_ = {}, P = [], A = void 0] = typeof n.extraReducers == "function" ? $m(n.extraReducers) : [n.extraReducers], O = {
        ..._,
        ...u.sliceCaseReducersByType
      };
      return w_(n.initialState, (j) => {
        for (let M in O) j.addCase(M, O[M]);
        for (let M of u.sliceMatchers) j.addMatcher(M.matcher, M.reducer);
        for (let M of P) j.addMatcher(M.matcher, M.reducer);
        A && j.addDefaultCase(A);
      });
    }
    const f = (_) => _, d = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new WeakMap();
    let p;
    function y(_, P) {
      return p || (p = c()), p(_, P);
    }
    function g() {
      return p || (p = c()), p.getInitialState();
    }
    function m(_, P = !1) {
      function A(j) {
        let M = j[_];
        return typeof M > "u" && P && (M = na(h, A, g)), M;
      }
      function O(j = f) {
        return na(na(d, P, () => /* @__PURE__ */ new WeakMap()), j, () => {
          const M = {};
          for (const [T, F] of Object.entries(n.selectors ?? {})) M[T] = S_(F, j, () => na(h, j, g), P);
          return M;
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
      reducer: y,
      actions: u.actionCreators,
      caseReducers: u.sliceCaseReducersByName,
      getInitialState: g,
      ...m(a),
      injectInto(_, { reducerPath: P, ...A } = {}) {
        const O = P ?? a;
        return _.inject({
          reducerPath: O,
          reducer: y
        }, A), {
          ...x,
          ...m(O, !0)
        };
      }
    };
    return x;
  };
}
function S_(e, t, r, n) {
  function i(a, ...o) {
    let l = t(a);
    return typeof l > "u" && n && (l = r()), e(l, ...o);
  }
  return i.unwrapped = e, i;
}
var qe = /* @__PURE__ */ A_();
function E_() {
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
function k_({ type: e, reducerName: t, createNotation: r }, n, i) {
  let a, o;
  if ("reducer" in n) {
    if (r && !C_(n)) throw new Error(Je(17));
    a = n.reducer, o = n.prepare;
  } else a = n;
  i.addCase(e, a).exposeCaseReducer(t, a).exposeAction(t, o ? et(e, o) : et(e));
}
function j_(e) {
  return e._reducerDefinitionType === "asyncThunk";
}
function C_(e) {
  return e._reducerDefinitionType === "reducerWithPrepare";
}
function I_({ type: e, reducerName: t }, r, n, i) {
  if (!i) throw new Error(Je(18));
  const { payloadCreator: a, fulfilled: o, pending: l, rejected: u, settled: s, options: c } = r, f = i(e, a, c);
  n.exposeAction(t, f), o && n.addCase(f.fulfilled, o), l && n.addCase(f.pending, l), u && n.addCase(f.rejected, u), s && n.addMatcher(f.settled, s), n.exposeCaseReducer(t, {
    fulfilled: o || ia,
    pending: l || ia,
    rejected: u || ia,
    settled: s || ia
  });
}
function ia() {
}
var M_ = "task", Lm = "listener", Rm = "completed", js = "cancelled", T_ = `task-${js}`, D_ = `task-${Rm}`, xu = `${Lm}-${js}`, N_ = `${Lm}-${Rm}`, Fo = class {
  constructor(e) {
    this.code = e, this.message = `${M_} ${js} (reason: ${e})`;
  }
  name = "TaskAbortError";
  message;
}, Cs = (e, t) => {
  if (typeof e != "function") throw new TypeError(Je(32));
}, La = () => {
}, Bm = (e, t = La) => (e.catch(t), e), zm = (e, t) => (e.addEventListener("abort", t, { once: !0 }), () => e.removeEventListener("abort", t)), Nr = (e) => {
  if (e.aborted) throw new Fo(e.reason);
};
function Fm(e, t) {
  let r = La;
  return new Promise((n, i) => {
    const a = () => i(new Fo(e.reason));
    if (e.aborted) {
      a();
      return;
    }
    r = zm(e, a), t.finally(() => r()).then(n, i);
  }).finally(() => {
    r = La;
  });
}
var $_ = async (e, t) => {
  try {
    return await Promise.resolve(), {
      status: "ok",
      value: await e()
    };
  } catch (r) {
    return {
      status: r instanceof Fo ? "cancelled" : "rejected",
      error: r
    };
  } finally {
    t?.();
  }
}, Ra = (e) => (t) => Bm(Fm(e, t).then((r) => (Nr(e), r))), Km = (e) => {
  const t = Ra(e);
  return (r) => t(new Promise((n) => setTimeout(n, r)));
}, { assign: mn } = Object, Ff = {}, Ko = "listenerMiddleware", L_ = (e, t) => {
  const r = (n) => zm(e, () => n.abort(e.reason));
  return (n, i) => {
    Cs(n, "taskExecutor");
    const a = new AbortController();
    r(a);
    const o = $_(async () => {
      Nr(e), Nr(a.signal);
      const l = await n({
        pause: Ra(a.signal),
        delay: Km(a.signal),
        signal: a.signal
      });
      return Nr(a.signal), l;
    }, () => a.abort(D_));
    return i?.autoJoin && t.push(o.catch(La)), {
      result: Ra(e)(o),
      cancel() {
        a.abort(T_);
      }
    };
  };
}, R_ = (e, t) => {
  const r = async (n, i) => {
    Nr(t);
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
      const l = await Fm(t, Promise.race(o));
      return Nr(t), l;
    } finally {
      a();
    }
  };
  return (n, i) => Bm(r(n, i));
}, Wm = (e) => {
  let { type: t, actionCreator: r, matcher: n, predicate: i, effect: a } = e;
  if (t) i = et(t).match;
  else if (r)
    t = r.type, i = r.match;
  else if (n) i = n;
  else if (!i)
    throw new Error(Je(21));
  return Cs(a, "options.listener"), {
    predicate: i,
    type: t,
    effect: a
  };
}, Um = /* @__PURE__ */ mn((e) => {
  const { type: t, predicate: r, effect: n } = Wm(e);
  return {
    id: __(),
    effect: n,
    type: t,
    predicate: r,
    pending: /* @__PURE__ */ new Set(),
    unsubscribe: () => {
      throw new Error(Je(22));
    }
  };
}, { withTypes: () => Um }), Kf = (e, t) => {
  const { type: r, effect: n, predicate: i } = Wm(t);
  return Array.from(e.values()).find((a) => (typeof r == "string" ? a.type === r : a.predicate === i) && a.effect === n);
}, _u = (e) => {
  e.pending.forEach((t) => {
    t.abort(xu);
  });
}, B_ = (e, t) => () => {
  for (const r of t.keys()) _u(r);
  e.clear();
}, Wf = (e, t, r) => {
  try {
    e(t, r);
  } catch (n) {
    setTimeout(() => {
      throw n;
    }, 0);
  }
}, qm = /* @__PURE__ */ mn(/* @__PURE__ */ et(`${Ko}/add`), { withTypes: () => qm }), z_ = /* @__PURE__ */ et(`${Ko}/removeAll`), Hm = /* @__PURE__ */ mn(/* @__PURE__ */ et(`${Ko}/remove`), { withTypes: () => Hm }), F_ = (...e) => {
  console.error(`${Ko}/error`, ...e);
}, Ei = (e = {}) => {
  const t = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), n = (h) => {
    const p = r.get(h) ?? 0;
    r.set(h, p + 1);
  }, i = (h) => {
    const p = r.get(h) ?? 1;
    p === 1 ? r.delete(h) : r.set(h, p - 1);
  }, { extra: a, onError: o = F_ } = e;
  Cs(o, "onError");
  const l = (h) => (h.unsubscribe = () => t.delete(h.id), t.set(h.id, h), (p) => {
    h.unsubscribe(), p?.cancelActive && _u(h);
  }), u = (h) => l(Kf(t, h) ?? Um(h));
  mn(u, { withTypes: () => u });
  const s = (h) => {
    const p = Kf(t, h);
    return p && (p.unsubscribe(), h.cancelActive && _u(p)), !!p;
  };
  mn(s, { withTypes: () => s });
  const c = async (h, p, y, g) => {
    const m = new AbortController(), x = R_(u, m.signal), _ = [];
    try {
      h.pending.add(m), n(h), await Promise.resolve(h.effect(p, mn({}, y, {
        getOriginalState: g,
        condition: (P, A) => x(P, A).then(Boolean),
        take: x,
        delay: Km(m.signal),
        pause: Ra(m.signal),
        extra: a,
        signal: m.signal,
        fork: L_(m.signal, _),
        unsubscribe: h.unsubscribe,
        subscribe: () => {
          t.set(h.id, h);
        },
        cancelActiveListeners: () => {
          h.pending.forEach((P, A, O) => {
            P !== m && (P.abort(xu), O.delete(P));
          });
        },
        cancel: () => {
          m.abort(xu), h.pending.delete(m);
        },
        throwIfCancelled: () => {
          Nr(m.signal);
        }
      })));
    } catch (P) {
      P instanceof Fo || Wf(o, P, { raisedBy: "effect" });
    } finally {
      await Promise.all(_), m.abort(N_), i(h), h.pending.delete(m);
    }
  }, f = B_(t, r);
  return {
    middleware: (h) => (p) => (y) => {
      if (!xm(y)) return p(y);
      if (qm.match(y)) return u(y.payload);
      if (z_.match(y)) {
        f();
        return;
      }
      if (Hm.match(y)) return s(y.payload);
      let g = h.getState();
      const m = () => {
        if (g === Ff) throw new Error(Je(23));
        return g;
      };
      let x;
      try {
        if (x = p(y), t.size > 0) {
          const _ = h.getState(), P = Array.from(t.values());
          for (const A of P) {
            let O = !1;
            try {
              O = A.predicate(y, _, g);
            } catch (j) {
              O = !1, Wf(o, j, { raisedBy: "predicate" });
            }
            O && c(A, y, h, m);
          }
        }
      } finally {
        g = Ff;
      }
      return x;
    },
    startListening: u,
    stopListening: s,
    clearListeners: f
  };
};
function Je(e) {
  return `Minified Redux Toolkit error #${e}; visit https://redux-toolkit.js.org/Errors?code=${e} for the full message or use the non-minified dev environment for full errors. `;
}
var Vm = qe({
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
}), { setMargin: K_, setLayout: W_, setChartSize: U_, setScale: q_ } = Vm.actions, H_ = Vm.reducer;
function Ym(e, t, r) {
  return Array.isArray(e) && e && t + r !== 0 ? e.slice(t, r + 1) : e;
}
function ie(e) {
  return Number.isFinite(e);
}
function Nt(e) {
  return typeof e == "number" && e > 0 && Number.isFinite(e);
}
function Uf(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function fn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Uf(Object(r), !0).forEach(function(n) {
      V_(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Uf(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function V_(e, t, r) {
  return (t = Y_(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function Y_(e) {
  var t = G_(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function G_(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function ue(e, t, r) {
  return ve(e) || ve(t) ? r : Dt(t) ? (0, Br.default)(e, t, r) : typeof t == "function" ? t(e) : r;
}
var X_ = (e, t, r) => {
  if (t && r) {
    var { width: n, height: i } = r, { align: a, verticalAlign: o, layout: l } = t;
    if ((l === "vertical" || l === "horizontal" && o === "middle") && a !== "center" && Z(e[a])) return fn(fn({}, e), {}, { [a]: e[a] + (n || 0) });
    if ((l === "horizontal" || l === "vertical" && a === "center") && o !== "middle" && Z(e[o])) return fn(fn({}, e), {}, { [o]: e[o] + (i || 0) });
  }
  return e;
}, ft = (e, t) => e === "horizontal" && t === "xAxis" || e === "vertical" && t === "yAxis" || e === "centric" && t === "angleAxis" || e === "radial" && t === "radiusAxis", Gm = (e, t, r, n) => {
  if (n) return e.map((l) => l.coordinate);
  var i, a, o = e.map((l) => (l.coordinate === t && (i = !0), l.coordinate === r && (a = !0), l.coordinate));
  return i || o.push(t), a || o.push(r), o;
}, Xm = (e, t, r) => {
  if (!e) return null;
  var { duplicateDomain: n, type: i, range: a, scale: o, realScaleType: l, isCategorical: u, categoricalDomain: s, tickCount: c, ticks: f, niceTicks: d, axisType: h } = e;
  if (!o) return null;
  var p = l === "scaleBand" && o.bandwidth ? o.bandwidth() / 2 : 2, y = (t || r) && i === "category" && o.bandwidth ? o.bandwidth() / p : 0;
  return y = h === "angleAxis" && a && a.length >= 2 ? Ne(a[0] - a[1]) * 2 * y : y, t && (f || d) ? (f || d || []).map((g, m) => {
    var x = n ? n.indexOf(g) : g, _ = o.map(x);
    return ie(_) ? {
      coordinate: _ + y,
      value: g,
      offset: y,
      index: m
    } : null;
  }).filter(Xe) : u && s ? s.map((g, m) => {
    var x = o.map(g);
    return ie(x) ? {
      coordinate: x + y,
      value: g,
      index: m,
      offset: y
    } : null;
  }).filter(Xe) : o.ticks && !r && c != null ? o.ticks(c).map((g, m) => {
    var x = o.map(g);
    return ie(x) ? {
      coordinate: x + y,
      value: g,
      index: m,
      offset: y
    } : null;
  }).filter(Xe) : o.domain().map((g, m) => {
    var x = o.map(g);
    return ie(x) ? {
      coordinate: x + y,
      value: n ? n[g] : g,
      index: m,
      offset: y
    } : null;
  }).filter(Xe);
}, Z_ = (e, t) => {
  if (!t || t.length !== 2 || !Z(t[0]) || !Z(t[1])) return e;
  var r = Math.min(t[0], t[1]), n = Math.max(t[0], t[1]), i = [e[0], e[1]];
  return (!Z(e[0]) || e[0] < r) && (i[0] = r), (!Z(e[1]) || e[1] > n) && (i[1] = n), i[0] > n && (i[0] = n), i[1] < r && (i[1] = r), i;
}, Q_ = (e) => {
  var t, r = e.length;
  if (!(r <= 0)) {
    var n = (t = e[0]) === null || t === void 0 ? void 0 : t.length;
    if (!(n == null || n <= 0))
      for (var i = 0; i < n; ++i)
        for (var a = 0, o = 0, l = 0; l < r; ++l) {
          var u = e[l], s = u?.[i];
          if (s != null) {
            var c = s[1], f = s[0], d = _t(c) ? f : c;
            d >= 0 ? (s[0] = a, a += d, s[1] = a) : (s[0] = o, o += d, s[1] = o);
          }
        }
  }
}, J_ = (e) => {
  var t, r = e.length;
  if (!(r <= 0)) {
    var n = (t = e[0]) === null || t === void 0 ? void 0 : t.length;
    if (!(n == null || n <= 0))
      for (var i = 0; i < n; ++i)
        for (var a = 0, o = 0; o < r; ++o) {
          var l = e[o], u = l?.[i];
          if (u != null) {
            var s = _t(u[1]) ? u[0] : u[1];
            s >= 0 ? (u[0] = a, a += s, u[1] = a) : (u[0] = 0, u[1] = 0);
          }
        }
  }
}, eP = {
  sign: Q_,
  expand: Tw,
  none: Rr,
  silhouette: Dw,
  wiggle: Nw,
  positive: J_
}, tP = (e, t, r) => {
  var n, i = (n = eP[r]) !== null && n !== void 0 ? n : Rr, a = Mw().keys(t).value((o, l) => Number(ue(o, l, 0))).order(fu).offset(i)(e);
  return a.forEach((o, l) => {
    o.forEach((u, s) => {
      var c = ue(e[s], t[l], 0);
      Array.isArray(c) && c.length === 2 && Z(c[0]) && Z(c[1]) && (u[0] = c[0], u[1] = c[1]);
    });
  }), a;
};
function Zm(e) {
  return e == null ? void 0 : String(e);
}
function Ba(e) {
  var { axis: t, ticks: r, bandSize: n, entry: i, index: a, dataKey: o } = e;
  if (t.type === "category") {
    if (!t.allowDuplicatedCategory && t.dataKey && !ve(i[t.dataKey])) {
      var l = tm(r, "value", i[t.dataKey]);
      if (l) return l.coordinate + n / 2;
    }
    return r != null && r[a] ? r[a].coordinate + n / 2 : null;
  }
  var u = ue(i, ve(o) ? t.dataKey : o), s = t.scale.map(u);
  return Z(s) ? s : null;
}
var qf = (e) => {
  var { axis: t, ticks: r, offset: n, bandSize: i, entry: a, index: o } = e;
  if (t.type === "category") return r[o] ? r[o].coordinate + n : null;
  var l = ue(a, t.dataKey, t.scale.domain()[o]);
  if (ve(l)) return null;
  var u = t.scale.map(l);
  return Z(u) ? u - i / 2 + n : null;
}, rP = (e) => {
  var { numericAxis: t } = e, r = t.scale.domain();
  if (t.type === "number") {
    var n = Math.min(r[0], r[1]), i = Math.max(r[0], r[1]);
    return n <= 0 && i >= 0 ? 0 : i < 0 ? i : n;
  }
  return r[0];
}, nP = (e) => {
  var t = e.flat(2).filter(Z);
  return [Math.min(...t), Math.max(...t)];
}, iP = (e) => [e[0] === 1 / 0 ? 0 : e[0], e[1] === -1 / 0 ? 0 : e[1]], aP = (e, t, r) => {
  if (e != null)
    return iP(Object.keys(e).reduce((n, i) => {
      var a = e[i];
      if (!a) return n;
      var { stackedData: o } = a, l = o.reduce((u, s) => {
        var c = nP(Ym(s, t, r));
        return !ie(c[0]) || !ie(c[1]) ? u : [Math.min(u[0], c[0]), Math.max(u[1], c[1])];
      }, [1 / 0, -1 / 0]);
      return [Math.min(l[0], n[0]), Math.max(l[1], n[1])];
    }, [1 / 0, -1 / 0]));
}, Hf = /^dataMin[\s]*-[\s]*([0-9]+([.]{1}[0-9]+){0,1})$/, Vf = /^dataMax[\s]*\+[\s]*([0-9]+([.]{1}[0-9]+){0,1})$/, $t = (e, t, r) => {
  if (e && e.scale && e.scale.bandwidth) {
    var n = e.scale.bandwidth();
    if (!r || n > 0) return n;
  }
  if (e && t && t.length >= 2) {
    for (var i = (0, To.default)(t, (c) => c.coordinate), a = 1 / 0, o = 1, l = i.length; o < l; o++) {
      var u = i[o], s = i[o - 1];
      a = Math.min((u?.coordinate || 0) - (s?.coordinate || 0), a);
    }
    return a === 1 / 0 ? 0 : a;
  }
  return r ? void 0 : 0;
};
function Yf(e) {
  var { tooltipEntrySettings: t, dataKey: r, payload: n, value: i, name: a } = e;
  return fn(fn({}, t), {}, {
    dataKey: r,
    payload: n,
    value: i,
    name: a
  });
}
function zt(e, t) {
  if (e) return String(e);
  if (typeof t == "string") return t;
}
var oP = (e, t) => {
  if (t === "horizontal") return e.relativeX;
  if (t === "vertical") return e.relativeY;
}, lP = (e, t) => t === "centric" ? e.angle : e.radius, rr = (e) => e.layout.width, nr = (e) => e.layout.height, uP = (e) => e.layout.scale, Qm = (e) => e.layout.margin, Wo = I((e) => e.cartesianAxis.xAxis, (e) => Object.values(e)), Uo = I((e) => e.cartesianAxis.yAxis, (e) => Object.values(e)), Jm = "data-recharts-item-index", sP = "data-recharts-item-id";
function Gf(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function aa(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Gf(Object(r), !0).forEach(function(n) {
      cP(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Gf(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function cP(e, t, r) {
  return (t = fP(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function fP(e) {
  var t = dP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function dP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var vP = (e) => e.brush.height;
function hP(e) {
  return Uo(e).reduce((t, r) => r.orientation === "left" && !r.mirror && !r.hide ? t + (typeof r.width == "number" ? r.width : 60) : t, 0);
}
function pP(e) {
  return Uo(e).reduce((t, r) => r.orientation === "right" && !r.mirror && !r.hide ? t + (typeof r.width == "number" ? r.width : 60) : t, 0);
}
function mP(e) {
  return Wo(e).reduce((t, r) => r.orientation === "top" && !r.mirror && !r.hide ? t + r.height : t, 0);
}
function yP(e) {
  return Wo(e).reduce((t, r) => r.orientation === "bottom" && !r.mirror && !r.hide ? t + r.height : t, 0);
}
var Ce = I([
  rr,
  nr,
  Qm,
  vP,
  hP,
  pP,
  mP,
  yP,
  ym,
  Hx
], (e, t, r, n, i, a, o, l, u, s) => {
  var c = {
    left: (r.left || 0) + i,
    right: (r.right || 0) + a
  }, f = aa(aa({}, {
    top: (r.top || 0) + o,
    bottom: (r.bottom || 0) + l
  }), c), d = f.bottom;
  f.bottom += n, f = X_(f, u, s);
  var h = e - f.left - f.right, p = t - f.top - f.bottom;
  return aa(aa({ brushBottom: d }, f), {}, {
    width: Math.max(h, 0),
    height: Math.max(p, 0)
  });
}), gP = I(Ce, (e) => ({
  x: e.left,
  y: e.top,
  width: e.width,
  height: e.height
})), Is = I(rr, nr, (e, t) => ({
  x: 0,
  y: 0,
  width: e,
  height: t
})), bP = /* @__PURE__ */ (0, v.createContext)(null), Se = () => (0, v.useContext)(bP) != null, qo = (e) => e.brush, Ho = I([
  qo,
  Ce,
  Qm
], (e, t, r) => ({
  height: e.height,
  x: Z(e.x) ? e.x : t.left,
  y: Z(e.y) ? e.y : t.top + t.height + t.brushBottom - (r?.bottom || 0),
  width: Z(e.width) ? e.width : t.width
})), wP = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r, n, { signal: i, edges: a } = {}) {
    let o, l = null;
    const u = a != null && a.includes("leading"), s = a == null || a.includes("trailing"), c = () => {
      l !== null && (r.apply(o, l), o = void 0, l = null);
    }, f = () => {
      s && c(), y();
    };
    let d = null;
    const h = () => {
      d != null && clearTimeout(d), d = setTimeout(() => {
        d = null, f();
      }, n);
    }, p = () => {
      d !== null && (clearTimeout(d), d = null);
    }, y = () => {
      p(), o = void 0, l = null;
    }, g = () => {
      c();
    }, m = function(...x) {
      if (i?.aborted) return;
      o = this, l = x;
      const _ = d == null;
      h(), u && _ && c();
    };
    return m.schedule = h, m.cancel = y, m.flush = g, i?.addEventListener("abort", y, { once: !0 }), m;
  }
  e.debounce = t;
})), xP = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = wP();
  function r(n, i = 0, a = {}) {
    typeof a != "object" && (a = {});
    const { leading: o = !1, trailing: l = !0, maxWait: u } = a, s = Array(2);
    o && (s[0] = "leading"), l && (s[1] = "trailing");
    let c, f = null;
    const d = t.debounce(function(...y) {
      c = n.apply(this, y), f = null;
    }, i, { edges: s }), h = function(...y) {
      return u != null && (f === null && (f = Date.now()), Date.now() - f >= u) ? (c = n.apply(this, y), f = Date.now(), d.cancel(), d.schedule(), c) : (d.apply(this, y), c);
    }, p = () => (d.flush(), c);
    return h.cancel = d.cancel, h.flush = p, h;
  }
  e.debounce = r;
})), _P = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = xP();
  function r(n, i = 0, a = {}) {
    const { leading: o = !0, trailing: l = !0 } = a;
    return t.debounce(n, i, {
      leading: o,
      maxWait: i,
      trailing: l
    });
  }
  e.throttle = r;
})), PP = /* @__PURE__ */ J(((e, t) => {
  t.exports = _P().throttle;
})), OP = /* @__PURE__ */ nt(PP()), AP = !0, za = function(t, r) {
  for (var n = arguments.length, i = new Array(n > 2 ? n - 2 : 0), a = 2; a < n; a++) i[a - 2] = arguments[a];
  if (AP && typeof console < "u" && console.warn && (r === void 0 && console.warn("LogUtils requires an error message argument"), !t))
    if (r === void 0) console.warn("Minified exception occurred; use the non-minified dev environment for the full error message and additional helpful warnings.");
    else {
      var o = 0;
      console.warn(r.replace(/%s/g, () => i[o++]));
    }
}, Ct = {
  width: "100%",
  height: "100%",
  debounce: 0,
  minWidth: 0,
  initialDimension: {
    width: -1,
    height: -1
  }
}, ey = (e, t, r) => {
  var { width: n = Ct.width, height: i = Ct.height, aspect: a, maxHeight: o } = r, l = zr(n) ? e : Number(n), u = zr(i) ? t : Number(i);
  return a && a > 0 && (l ? u = l / a : u && (l = u * a), o && u != null && u > o && (u = o)), {
    calculatedWidth: l,
    calculatedHeight: u
  };
}, SP = {
  width: 0,
  height: 0,
  overflow: "visible"
}, EP = {
  width: 0,
  overflowX: "visible"
}, kP = {
  height: 0,
  overflowY: "visible"
}, jP = {}, CP = (e) => {
  var { width: t, height: r } = e, n = zr(t), i = zr(r);
  return n && i ? SP : n ? EP : i ? kP : jP;
};
function IP(e) {
  var { width: t, height: r, aspect: n } = e, i = t, a = r;
  return i === void 0 && a === void 0 ? (i = Ct.width, a = Ct.height) : i === void 0 ? i = n && n > 0 ? void 0 : Ct.width : a === void 0 && (a = n && n > 0 ? void 0 : Ct.height), {
    width: i,
    height: a
  };
}
function Pu() {
  return Pu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Pu.apply(null, arguments);
}
function Xf(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Zf(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Xf(Object(r), !0).forEach(function(n) {
      MP(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Xf(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function MP(e, t, r) {
  return (t = TP(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function TP(e) {
  var t = DP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function DP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var ty = /* @__PURE__ */ (0, v.createContext)(Ct.initialDimension);
function NP(e) {
  return Nt(e.width) && Nt(e.height);
}
function ry(e) {
  var { children: t, width: r, height: n } = e, i = (0, v.useMemo)(() => ({
    width: r,
    height: n
  }), [r, n]);
  return NP(i) ? /* @__PURE__ */ v.createElement(ty.Provider, { value: i }, t) : null;
}
var Ms = () => (0, v.useContext)(ty), $P = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { aspect: r, initialDimension: n = Ct.initialDimension, width: i, height: a, minWidth: o = Ct.minWidth, minHeight: l, maxHeight: u, children: s, debounce: c = Ct.debounce, id: f, className: d, onResize: h, style: p = {} } = e, y = (0, v.useRef)(null), g = (0, v.useRef)();
  g.current = h, (0, v.useImperativeHandle)(t, () => y.current);
  var [m, x] = (0, v.useState)({
    containerWidth: n.width,
    containerHeight: n.height
  }), _ = (0, v.useCallback)((M, T) => {
    x((F) => {
      var D = Math.round(M), L = Math.round(T);
      return F.containerWidth === D && F.containerHeight === L ? F : {
        containerWidth: D,
        containerHeight: L
      };
    });
  }, []);
  (0, v.useEffect)(() => {
    if (y.current == null || typeof ResizeObserver > "u") return Ot;
    var M = (L) => {
      var $, W = L[0];
      if (W != null) {
        var { width: N, height: U } = W.contentRect;
        _(N, U), ($ = g.current) === null || $ === void 0 || $.call(g, N, U);
      }
    };
    c > 0 && (M = (0, OP.default)(M, c, {
      trailing: !0,
      leading: !1
    }));
    var T = new ResizeObserver(M), { width: F, height: D } = y.current.getBoundingClientRect();
    return _(F, D), T.observe(y.current), () => {
      T.disconnect();
    };
  }, [_, c]);
  var { containerWidth: P, containerHeight: A } = m;
  za(!r || r > 0, "The aspect(%s) must be greater than zero.", r);
  var { calculatedWidth: O, calculatedHeight: j } = ey(P, A, {
    width: i,
    height: a,
    aspect: r,
    maxHeight: u
  });
  return za(O != null && O > 0 || j != null && j > 0, `The width(%s) and height(%s) of chart should be greater than 0,
       please check the style of container, or the props width(%s) and height(%s),
       or add a minWidth(%s) or minHeight(%s) or use aspect(%s) to control the
       height and width.`, O, j, i, a, o, l, r), /* @__PURE__ */ v.createElement("div", {
    id: f ? "".concat(f) : void 0,
    className: ne("recharts-responsive-container", d),
    style: Zf(Zf({}, p), {}, {
      width: i,
      height: a,
      minWidth: o,
      minHeight: l,
      maxHeight: u
    }),
    ref: y
  }, /* @__PURE__ */ v.createElement("div", { style: CP({
    width: i,
    height: a
  }) }, /* @__PURE__ */ v.createElement(ry, {
    width: O,
    height: j
  }, s)));
}), N4 = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var r = Ms();
  if (Nt(r.width) && Nt(r.height)) return e.children;
  var { width: n, height: i } = IP({
    width: e.width,
    height: e.height,
    aspect: e.aspect
  }), { calculatedWidth: a, calculatedHeight: o } = ey(void 0, void 0, {
    width: n,
    height: i,
    aspect: e.aspect,
    maxHeight: e.maxHeight
  });
  return Z(a) && Z(o) ? /* @__PURE__ */ v.createElement(ry, {
    width: a,
    height: o
  }, e.children) : /* @__PURE__ */ v.createElement($P, Pu({}, e, {
    width: n,
    height: i,
    ref: t
  }));
});
function Ts(e) {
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
var Vo = () => {
  var e, t = Se(), r = G(gP), n = G(Ho), i = (e = G(qo)) === null || e === void 0 ? void 0 : e.padding;
  return !t || !n || !i ? r : {
    width: n.width - i.left - i.right,
    height: n.height - i.top - i.bottom,
    x: i.left,
    y: i.top
  };
}, LP = {
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
  width: 0,
  height: 0,
  brushBottom: 0
}, ny = () => {
  var e;
  return (e = G(Ce)) !== null && e !== void 0 ? e : LP;
}, Ds = () => G(rr), Ns = () => G(nr), RP = () => G((e) => e.layout.margin), ae = (e) => e.layout.layoutType, xr = () => G(ae), $s = () => {
  var e = xr();
  if (e === "horizontal" || e === "vertical") return e;
}, Ls = (e) => {
  var t = e.layout.layoutType;
  if (t === "centric" || t === "radial") return t;
}, iy = () => G(Ls), BP = () => xr() !== void 0, ki = (e) => {
  var t = de(), r = Se(), { width: n, height: i } = e, a = Ms(), o = n, l = i;
  return a && (o = a.width > 0 ? a.width : n, l = a.height > 0 ? a.height : i), (0, v.useEffect)(() => {
    !r && Nt(o) && Nt(l) && t(U_({
      width: o,
      height: l
    }));
  }, [
    t,
    r,
    o,
    l
  ]), null;
}, ay = /* @__PURE__ */ Symbol.for("immer-nothing"), Qf = /* @__PURE__ */ Symbol.for("immer-draftable"), tt = /* @__PURE__ */ Symbol.for("immer-state");
function gt(e, ...t) {
  throw new Error(`[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`);
}
var di = Object.getPrototypeOf;
function Pn(e) {
  return !!e && !!e[tt];
}
function Kr(e) {
  return e ? oy(e) || Array.isArray(e) || !!e[Qf] || !!e.constructor?.[Qf] || ji(e) || Go(e) : !1;
}
var zP = Object.prototype.constructor.toString(), Jf = /* @__PURE__ */ new WeakMap();
function oy(e) {
  if (!e || typeof e != "object") return !1;
  const t = Object.getPrototypeOf(e);
  if (t === null || t === Object.prototype) return !0;
  const r = Object.hasOwnProperty.call(t, "constructor") && t.constructor;
  if (r === Object) return !0;
  if (typeof r != "function") return !1;
  let n = Jf.get(r);
  return n === void 0 && (n = Function.toString.call(r), Jf.set(r, n)), n === zP;
}
function Fa(e, t, r = !0) {
  Yo(e) === 0 ? (r ? Reflect.ownKeys(e) : Object.keys(e)).forEach((n) => {
    t(n, e[n], e);
  }) : e.forEach((n, i) => t(i, n, e));
}
function Yo(e) {
  const t = e[tt];
  return t ? t.type_ : Array.isArray(e) ? 1 : ji(e) ? 2 : Go(e) ? 3 : 0;
}
function Ou(e, t) {
  return Yo(e) === 2 ? e.has(t) : Object.prototype.hasOwnProperty.call(e, t);
}
function ly(e, t, r) {
  const n = Yo(e);
  n === 2 ? e.set(t, r) : n === 3 ? e.add(r) : e[t] = r;
}
function FP(e, t) {
  return e === t ? e !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
function ji(e) {
  return e instanceof Map;
}
function Go(e) {
  return e instanceof Set;
}
function jr(e) {
  return e.copy_ || e.base_;
}
function Au(e, t) {
  if (ji(e)) return new Map(e);
  if (Go(e)) return new Set(e);
  if (Array.isArray(e)) return Array.prototype.slice.call(e);
  const r = oy(e);
  if (t === !0 || t === "class_only" && !r) {
    const n = Object.getOwnPropertyDescriptors(e);
    delete n[tt];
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
    return Object.create(di(e), n);
  } else {
    const n = di(e);
    return n !== null && r ? { ...e } : Object.assign(Object.create(n), e);
  }
}
function Rs(e, t = !1) {
  return Xo(e) || Pn(e) || !Kr(e) || (Yo(e) > 1 && Object.defineProperties(e, {
    set: oa,
    add: oa,
    clear: oa,
    delete: oa
  }), Object.freeze(e), t && Object.values(e).forEach((r) => Rs(r, !0))), e;
}
function KP() {
  gt(2);
}
var oa = { value: KP };
function Xo(e) {
  return e === null || typeof e != "object" ? !0 : Object.isFrozen(e);
}
var WP = {};
function Wr(e) {
  const t = WP[e];
  return t || gt(0, e), t;
}
var vi;
function uy() {
  return vi;
}
function UP(e, t) {
  return {
    drafts_: [],
    parent_: e,
    immer_: t,
    canAutoFreeze_: !0,
    unfinalizedDrafts_: 0
  };
}
function ed(e, t) {
  t && (Wr("Patches"), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function Su(e) {
  Eu(e), e.drafts_.forEach(qP), e.drafts_ = null;
}
function Eu(e) {
  e === vi && (vi = e.parent_);
}
function td(e) {
  return vi = UP(vi, e);
}
function qP(e) {
  const t = e[tt];
  t.type_ === 0 || t.type_ === 1 ? t.revoke_() : t.revoked_ = !0;
}
function rd(e, t) {
  t.unfinalizedDrafts_ = t.drafts_.length;
  const r = t.drafts_[0];
  return e !== void 0 && e !== r ? (r[tt].modified_ && (Su(t), gt(4)), Kr(e) && (e = Ka(t, e), t.parent_ || Wa(t, e)), t.patches_ && Wr("Patches").generateReplacementPatches_(r[tt].base_, e, t.patches_, t.inversePatches_)) : e = Ka(t, r, []), Su(t), t.patches_ && t.patchListener_(t.patches_, t.inversePatches_), e !== ay ? e : void 0;
}
function Ka(e, t, r) {
  if (Xo(t)) return t;
  const n = e.immer_.shouldUseStrictIteration(), i = t[tt];
  if (!i)
    return Fa(t, (a, o) => nd(e, i, t, a, o, r), n), t;
  if (i.scope_ !== e) return t;
  if (!i.modified_)
    return Wa(e, i.base_, !0), i.base_;
  if (!i.finalized_) {
    i.finalized_ = !0, i.scope_.unfinalizedDrafts_--;
    const a = i.copy_;
    let o = a, l = !1;
    i.type_ === 3 && (o = new Set(a), a.clear(), l = !0), Fa(o, (u, s) => nd(e, i, a, u, s, r, l), n), Wa(e, a, !1), r && e.patches_ && Wr("Patches").generatePatches_(i, r, e.patches_, e.inversePatches_);
  }
  return i.copy_;
}
function nd(e, t, r, n, i, a, o) {
  if (i == null || typeof i != "object" && !o) return;
  const l = Xo(i);
  if (!(l && !o)) {
    if (Pn(i)) {
      const u = Ka(e, i, a && t && t.type_ !== 3 && !Ou(t.assigned_, n) ? a.concat(n) : void 0);
      if (ly(r, n, u), Pn(u)) e.canAutoFreeze_ = !1;
      else return;
    } else o && r.add(i);
    if (Kr(i) && !l) {
      if (!e.immer_.autoFreeze_ && e.unfinalizedDrafts_ < 1 || t && t.base_ && t.base_[n] === i && l) return;
      Ka(e, i), (!t || !t.scope_.parent_) && typeof n != "symbol" && (ji(r) ? r.has(n) : Object.prototype.propertyIsEnumerable.call(r, n)) && Wa(e, i);
    }
  }
}
function Wa(e, t, r = !1) {
  !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_ && Rs(t, r);
}
function HP(e, t) {
  const r = Array.isArray(e), n = {
    type_: r ? 1 : 0,
    scope_: t ? t.scope_ : uy(),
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
  let i = n, a = Bs;
  r && (i = [n], a = hi);
  const { revoke: o, proxy: l } = Proxy.revocable(i, a);
  return n.draft_ = l, n.revoke_ = o, l;
}
var Bs = {
  get(e, t) {
    if (t === tt) return e;
    const r = jr(e);
    if (!Ou(r, t)) return VP(e, r, t);
    const n = r[t];
    return e.finalized_ || !Kr(n) ? n : n === Dl(e.base_, t) ? (Nl(e), e.copy_[t] = ju(n, e)) : n;
  },
  has(e, t) {
    return t in jr(e);
  },
  ownKeys(e) {
    return Reflect.ownKeys(jr(e));
  },
  set(e, t, r) {
    const n = sy(jr(e), t);
    if (n?.set)
      return n.set.call(e.draft_, r), !0;
    if (!e.modified_) {
      const i = Dl(jr(e), t), a = i?.[tt];
      if (a && a.base_ === r)
        return e.copy_[t] = r, e.assigned_[t] = !1, !0;
      if (FP(r, i) && (r !== void 0 || Ou(e.base_, t))) return !0;
      Nl(e), ku(e);
    }
    return e.copy_[t] === r && (r !== void 0 || t in e.copy_) || Number.isNaN(r) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = r, e.assigned_[t] = !0), !0;
  },
  deleteProperty(e, t) {
    return Dl(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_[t] = !1, Nl(e), ku(e)) : delete e.assigned_[t], e.copy_ && delete e.copy_[t], !0;
  },
  getOwnPropertyDescriptor(e, t) {
    const r = jr(e), n = Reflect.getOwnPropertyDescriptor(r, t);
    return n && {
      writable: !0,
      configurable: e.type_ !== 1 || t !== "length",
      enumerable: n.enumerable,
      value: r[t]
    };
  },
  defineProperty() {
    gt(11);
  },
  getPrototypeOf(e) {
    return di(e.base_);
  },
  setPrototypeOf() {
    gt(12);
  }
}, hi = {};
Fa(Bs, (e, t) => {
  hi[e] = function() {
    return arguments[0] = arguments[0][0], t.apply(this, arguments);
  };
});
hi.deleteProperty = function(e, t) {
  return hi.set.call(this, e, t, void 0);
};
hi.set = function(e, t, r) {
  return Bs.set.call(this, e[0], t, r, e[0]);
};
function Dl(e, t) {
  const r = e[tt];
  return (r ? jr(r) : e)[t];
}
function VP(e, t, r) {
  const n = sy(t, r);
  return n ? "value" in n ? n.value : n.get?.call(e.draft_) : void 0;
}
function sy(e, t) {
  if (!(t in e)) return;
  let r = di(e);
  for (; r; ) {
    const n = Object.getOwnPropertyDescriptor(r, t);
    if (n) return n;
    r = di(r);
  }
}
function ku(e) {
  e.modified_ || (e.modified_ = !0, e.parent_ && ku(e.parent_));
}
function Nl(e) {
  e.copy_ || (e.copy_ = Au(e.base_, e.scope_.immer_.useStrictShallowCopy_));
}
var YP = class {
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
      typeof r != "function" && gt(6), n !== void 0 && typeof n != "function" && gt(7);
      let i;
      if (Kr(t)) {
        const a = td(this), o = ju(t, void 0);
        let l = !0;
        try {
          i = r(o), l = !1;
        } finally {
          l ? Su(a) : Eu(a);
        }
        return ed(a, n), rd(i, a);
      } else if (!t || typeof t != "object") {
        if (i = r(t), i === void 0 && (i = t), i === ay && (i = void 0), this.autoFreeze_ && Rs(i, !0), n) {
          const a = [], o = [];
          Wr("Patches").generateReplacementPatches_(t, i, a, o), n(a, o);
        }
        return i;
      } else gt(1, t);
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
    Kr(e) || gt(8), Pn(e) && (e = GP(e));
    const t = td(this), r = ju(e, void 0);
    return r[tt].isManual_ = !0, Eu(t), r;
  }
  finishDraft(e, t) {
    const r = e && e[tt];
    (!r || !r.isManual_) && gt(9);
    const { scope_: n } = r;
    return ed(n, t), rd(void 0, n);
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
    const n = Wr("Patches").applyPatches_;
    return Pn(e) ? n(e, t) : this.produce(e, (i) => n(i, t));
  }
};
function ju(e, t) {
  const r = ji(e) ? Wr("MapSet").proxyMap_(e, t) : Go(e) ? Wr("MapSet").proxySet_(e, t) : HP(e, t);
  return (t ? t.scope_ : uy()).drafts_.push(r), r;
}
function GP(e) {
  return Pn(e) || gt(10, e), cy(e);
}
function cy(e) {
  if (!Kr(e) || Xo(e)) return e;
  const t = e[tt];
  let r, n = !0;
  if (t) {
    if (!t.modified_) return t.base_;
    t.finalized_ = !0, r = Au(e, t.scope_.immer_.useStrictShallowCopy_), n = t.scope_.immer_.shouldUseStrictIteration();
  } else r = Au(e, !0);
  return Fa(r, (i, a) => {
    ly(r, i, cy(a));
  }, n), t && (t.finalized_ = !1), r;
}
var XP = new YP(), $4 = XP.produce;
var fy = qe({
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
      prepare: ye()
    },
    replaceLegendPayload: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = st(e).payload.indexOf(r);
        i > -1 && (e.payload[i] = n);
      },
      prepare: ye()
    },
    removeLegendPayload: {
      reducer(e, t) {
        var r = st(e).payload.indexOf(t.payload);
        r > -1 && e.payload.splice(r, 1);
      },
      prepare: ye()
    }
  }
}), { setLegendSize: id, setLegendSettings: ZP, addLegendPayload: dy, replaceLegendPayload: vy, removeLegendPayload: hy } = fy.actions, QP = fy.reducer;
function JP(e) {
  e();
}
function eO() {
  let e = null, t = null;
  return {
    clear() {
      e = null, t = null;
    },
    notify() {
      JP(() => {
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
var ad = {
  notify() {
  },
  get: () => []
};
function tO(e, t) {
  let r, n = ad, i = 0, a = !1;
  function o(y) {
    c();
    const g = n.subscribe(y);
    let m = !1;
    return () => {
      m || (m = !0, g(), f());
    };
  }
  function l() {
    n.notify();
  }
  function u() {
    p.onStateChange && p.onStateChange();
  }
  function s() {
    return a;
  }
  function c() {
    i++, r || (r = t ? t.addNestedSub(u) : e.subscribe(u), n = eO());
  }
  function f() {
    i--, r && i === 0 && (r(), r = void 0, n.clear(), n = ad);
  }
  function d() {
    a || (a = !0, c());
  }
  function h() {
    a && (a = !1, f());
  }
  const p = {
    addNestedSub: o,
    notifyNestedSubs: l,
    handleChangeWrapper: u,
    isSubscribed: s,
    trySubscribe: d,
    tryUnsubscribe: h,
    getListeners: () => n
  };
  return p;
}
var rO = () => typeof window < "u" && typeof window.document < "u" && typeof window.document.createElement < "u", nO = /* @__PURE__ */ rO(), iO = () => typeof navigator < "u" && navigator.product === "ReactNative", aO = /* @__PURE__ */ iO(), oO = () => nO || aO ? v.useLayoutEffect : v.useEffect, lO = /* @__PURE__ */ oO();
function od(e, t) {
  return e === t ? e !== 0 || t !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
function uO(e, t) {
  if (od(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  const r = Object.keys(e), n = Object.keys(t);
  if (r.length !== n.length) return !1;
  for (let i = 0; i < r.length; i++) if (!Object.prototype.hasOwnProperty.call(t, r[i]) || !od(e[r[i]], t[r[i]])) return !1;
  return !0;
}
var sO = /* @__PURE__ */ Symbol.for("react-redux-context"), cO = typeof globalThis < "u" ? globalThis : {};
function fO() {
  if (!v.createContext) return {};
  const e = cO[sO] ??= /* @__PURE__ */ new Map();
  let t = e.get(v.createContext);
  return t || (t = v.createContext(null), e.set(v.createContext, t)), t;
}
var dO = /* @__PURE__ */ fO();
function vO(e) {
  const { children: t, context: r, serverState: n, store: i } = e, a = v.useMemo(() => ({
    store: i,
    subscription: tO(i),
    getServerState: n ? () => n : void 0
  }), [i, n]), o = v.useMemo(() => i.getState(), [i]);
  lO(() => {
    const { subscription: u } = a;
    return u.onStateChange = u.notifyNestedSubs, u.trySubscribe(), o !== i.getState() && u.notifyNestedSubs(), () => {
      u.tryUnsubscribe(), u.onStateChange = void 0;
    };
  }, [a, o]);
  const l = r || dO;
  return /* @__PURE__ */ v.createElement(l.Provider, { value: a }, t);
}
var hO = vO, pO = /* @__PURE__ */ new Set([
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
function mO(e, t) {
  return e == null && t == null ? !0 : typeof e == "number" && typeof t == "number" ? e === t || e !== e && t !== t : e === t;
}
function Yr(e, t) {
  for (var r of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)])) if (pO.has(r)) {
    if (e[r] == null && t[r] == null) continue;
    if (!uO(e[r], t[r])) return !1;
  } else if (!mO(e[r], t[r])) return !1;
  return !0;
}
var yO = ["contextPayload"];
function Cu() {
  return Cu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Cu.apply(null, arguments);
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
function On(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ld(Object(r), !0).forEach(function(n) {
      gO(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ld(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function gO(e, t, r) {
  return (t = bO(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function bO(e) {
  var t = wO(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function wO(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function xO(e, t) {
  if (e == null) return {};
  var r, n, i = _O(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function _O(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function PO(e) {
  return e.value;
}
function OO(e) {
  var { contextPayload: t } = e, r = xO(e, yO), n = vm(t, e.payloadUniqBy, PO), i = On(On({}, r), {}, { payload: n });
  return /* @__PURE__ */ v.isValidElement(e.content) ? /* @__PURE__ */ v.cloneElement(e.content, i) : typeof e.content == "function" ? /* @__PURE__ */ v.createElement(e.content, i) : /* @__PURE__ */ v.createElement(sx, i);
}
function AO(e, t, r, n, i, a) {
  var { layout: o, align: l, verticalAlign: u } = t, s, c;
  return (!e || (e.left === void 0 || e.left === null) && (e.right === void 0 || e.right === null)) && (l === "center" && o === "vertical" ? s = { left: ((n || 0) - a.width) / 2 } : s = l === "right" ? { right: r && r.right || 0 } : { left: r && r.left || 0 }), (!e || (e.top === void 0 || e.top === null) && (e.bottom === void 0 || e.bottom === null)) && (u === "middle" ? c = { top: ((i || 0) - a.height) / 2 } : c = u === "bottom" ? { bottom: r && r.bottom || 0 } : { top: r && r.top || 0 }), On(On({}, s), c);
}
function SO(e) {
  var t = de();
  return (0, v.useEffect)(() => {
    t(ZP(e));
  }, [t, e]), null;
}
function EO(e) {
  var t = de();
  return (0, v.useEffect)(() => (t(id(e)), () => {
    t(id({
      width: 0,
      height: 0
    }));
  }), [t, e]), null;
}
function kO(e, t, r, n) {
  return e === "vertical" && t != null ? { height: t } : e === "horizontal" ? { width: r || n } : null;
}
var jO = {
  align: "center",
  iconSize: 14,
  inactiveColor: "#ccc",
  itemSorter: "value",
  layout: "horizontal",
  verticalAlign: "bottom"
};
function CO(e) {
  var t = me(e, jO), r = Gx(), n = H1(), i = RP(), { width: a, height: o, wrapperStyle: l, portal: u } = t, [s, c] = gm([r]), f = Ds(), d = Ns();
  if (f == null || d == null) return null;
  var h = f - (i?.left || 0) - (i?.right || 0), p = kO(t.layout, o, a, h), y = u ? l : On(On({
    position: "absolute",
    width: p?.width || a || "auto",
    height: p?.height || o || "auto"
  }, AO(l, t, i, f, d, s)), l), g = u ?? n;
  return g == null || r == null ? null : /* @__PURE__ */ (0, us.createPortal)(/* @__PURE__ */ v.createElement("div", {
    className: "recharts-legend-wrapper",
    style: y,
    ref: c
  }, /* @__PURE__ */ v.createElement(SO, {
    layout: t.layout,
    align: t.align,
    verticalAlign: t.verticalAlign,
    itemSorter: t.itemSorter
  }), !u && /* @__PURE__ */ v.createElement(EO, {
    width: s.width,
    height: s.height
  }), /* @__PURE__ */ v.createElement(OO, Cu({}, t, p, {
    margin: i,
    chartWidth: f,
    chartHeight: d,
    contextPayload: r
  }))), g);
}
var IO = /* @__PURE__ */ v.memo(CO, Yr);
IO.displayName = "Legend";
function Iu() {
  return Iu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Iu.apply(null, arguments);
}
function ud(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Wn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ud(Object(r), !0).forEach(function(n) {
      MO(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ud(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function MO(e, t, r) {
  return (t = TO(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function TO(e) {
  var t = DO(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function DO(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function NO(e) {
  return Array.isArray(e) && Dt(e[0]) && Dt(e[1]) ? e.join(" ~ ") : e;
}
var rn = {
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
function $O(e, t) {
  return t == null ? e : (0, To.default)(e, t);
}
var LO = (e) => {
  var { separator: t = rn.separator, contentStyle: r, itemStyle: n, labelStyle: i = rn.labelStyle, payload: a, formatter: o, itemSorter: l, wrapperClassName: u, labelClassName: s, label: c, labelFormatter: f, accessibilityLayer: d = rn.accessibilityLayer } = e, h = () => {
    if (a && a.length) {
      var A = {
        padding: 0,
        margin: 0
      }, O = $O(a, l).map((j, M) => {
        if (!j || j.type === "none") return null;
        var T = j.formatter || o || NO, { value: F, name: D } = j, L = F, $ = D;
        if (T) {
          var W = T(F, D, j, M, a);
          if (Array.isArray(W)) [L, $] = W;
          else if (W != null) L = W;
          else return null;
        }
        var N = Wn(Wn({}, rn.itemStyle), {}, { color: j.color || rn.itemStyle.color }, n);
        return /* @__PURE__ */ v.createElement("li", {
          className: "recharts-tooltip-item",
          key: "tooltip-item-".concat(M),
          style: N
        }, Dt($) ? /* @__PURE__ */ v.createElement("span", { className: "recharts-tooltip-item-name" }, $) : null, Dt($) ? /* @__PURE__ */ v.createElement("span", { className: "recharts-tooltip-item-separator" }, t) : null, /* @__PURE__ */ v.createElement("span", { className: "recharts-tooltip-item-value" }, L), /* @__PURE__ */ v.createElement("span", { className: "recharts-tooltip-item-unit" }, j.unit || ""));
      });
      return /* @__PURE__ */ v.createElement("ul", {
        className: "recharts-tooltip-item-list",
        style: A
      }, O);
    }
    return null;
  }, p = Wn(Wn({}, rn.contentStyle), r), y = Wn({ margin: 0 }, i), g = !ve(c), m = g ? c : "", x = ne("recharts-default-tooltip", u), _ = ne("recharts-tooltip-label", s);
  g && f && a !== void 0 && a !== null && (m = f(c, a));
  var P = d ? {
    role: "status",
    "aria-live": "assertive"
  } : {};
  return /* @__PURE__ */ v.createElement("div", Iu({
    className: x,
    style: p
  }, P), /* @__PURE__ */ v.createElement("p", {
    className: _,
    style: y
  }, /* @__PURE__ */ v.isValidElement(m) ? m : "".concat(m)), h());
}, Un = "recharts-tooltip-wrapper", RO = { visibility: "hidden" };
function BO(e) {
  var { coordinate: t, translateX: r, translateY: n } = e;
  return ne(Un, {
    ["".concat(Un, "-right")]: Z(r) && t && Z(t.x) && r >= t.x,
    ["".concat(Un, "-left")]: Z(r) && t && Z(t.x) && r < t.x,
    ["".concat(Un, "-bottom")]: Z(n) && t && Z(t.y) && n >= t.y,
    ["".concat(Un, "-top")]: Z(n) && t && Z(t.y) && n < t.y
  });
}
function sd(e) {
  var { allowEscapeViewBox: t, coordinate: r, key: n, offset: i, position: a, reverseDirection: o, tooltipDimension: l, viewBox: u, viewBoxDimension: s } = e;
  if (a && Z(a[n])) return a[n];
  var c = r[n] - l - (i > 0 ? i : 0), f = r[n] + i;
  if (t[n]) return o[n] ? c : f;
  var d = u[n];
  return d == null ? 0 : o[n] ? c < d ? Math.max(f, d) : Math.max(c, d) : s == null ? 0 : f + l > d + s ? Math.max(c, d) : Math.max(f, d);
}
function zO(e) {
  var { translateX: t, translateY: r, useTranslate3d: n } = e;
  return { transform: n ? "translate3d(".concat(t, "px, ").concat(r, "px, 0)") : "translate(".concat(t, "px, ").concat(r, "px)") };
}
function FO(e) {
  var { allowEscapeViewBox: t, coordinate: r, offsetTop: n, offsetLeft: i, position: a, reverseDirection: o, tooltipBox: l, useTranslate3d: u, viewBox: s } = e, c, f, d;
  return l.height > 0 && l.width > 0 && r ? (f = sd({
    allowEscapeViewBox: t,
    coordinate: r,
    key: "x",
    offset: i,
    position: a,
    reverseDirection: o,
    tooltipDimension: l.width,
    viewBox: s,
    viewBoxDimension: s.width
  }), d = sd({
    allowEscapeViewBox: t,
    coordinate: r,
    key: "y",
    offset: n,
    position: a,
    reverseDirection: o,
    tooltipDimension: l.height,
    viewBox: s,
    viewBoxDimension: s.height
  }), c = zO({
    translateX: f,
    translateY: d,
    useTranslate3d: u
  })) : c = RO, {
    cssProperties: c,
    cssClasses: BO({
      translateX: f,
      translateY: d,
      coordinate: r
    })
  };
}
var KO = () => !(typeof window < "u" && window.document && window.document.createElement && window.setTimeout), Cn = {
  devToolsEnabled: !0,
  isSsr: KO()
};
function py() {
  var [e, t] = (0, v.useState)(() => Cn.isSsr || !window.matchMedia ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return (0, v.useEffect)(() => {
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
function cd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function nn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? cd(Object(r), !0).forEach(function(n) {
      WO(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : cd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function WO(e, t, r) {
  return (t = UO(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function UO(e) {
  var t = qO(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function qO(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function HO(e) {
  if (!(e.prefersReducedMotion && e.isAnimationActive === "auto") && e.isAnimationActive && e.active)
    return "transform ".concat(e.animationDuration, "ms ").concat(e.animationEasing);
}
function VO(e) {
  var t, r, n, i, a, o, l = py(), [u, s] = v.useState(() => ({
    dismissed: !1,
    dismissedAtCoordinate: {
      x: 0,
      y: 0
    }
  }));
  v.useEffect(() => {
    var h = (p) => {
      if (p.key === "Escape") {
        var y, g, m, x;
        s({
          dismissed: !0,
          dismissedAtCoordinate: {
            x: (y = (g = e.coordinate) === null || g === void 0 ? void 0 : g.x) !== null && y !== void 0 ? y : 0,
            y: (m = (x = e.coordinate) === null || x === void 0 ? void 0 : x.y) !== null && m !== void 0 ? m : 0
          }
        });
      }
    };
    return document.addEventListener("keydown", h), () => {
      document.removeEventListener("keydown", h);
    };
  }, [(t = e.coordinate) === null || t === void 0 ? void 0 : t.x, (r = e.coordinate) === null || r === void 0 ? void 0 : r.y]), u.dismissed && (((n = (i = e.coordinate) === null || i === void 0 ? void 0 : i.x) !== null && n !== void 0 ? n : 0) !== u.dismissedAtCoordinate.x || ((a = (o = e.coordinate) === null || o === void 0 ? void 0 : o.y) !== null && a !== void 0 ? a : 0) !== u.dismissedAtCoordinate.y) && s(nn(nn({}, u), {}, { dismissed: !1 }));
  var { cssClasses: c, cssProperties: f } = FO({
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
  }), d = nn(nn({}, e.hasPortalFromProps ? {} : nn(nn({ transition: HO({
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
  return /* @__PURE__ */ v.createElement("div", {
    xmlns: "http://www.w3.org/1999/xhtml",
    tabIndex: -1,
    className: c,
    style: d,
    ref: e.innerRef
  }, e.children);
}
var YO = /* @__PURE__ */ v.memo(VO), my = () => {
  var e;
  return (e = G((t) => t.rootProps.accessibilityLayer)) !== null && e !== void 0 ? e : !0;
};
function Mu() {
  return Mu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Mu.apply(null, arguments);
}
function fd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function dd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? fd(Object(r), !0).forEach(function(n) {
      GO(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : fd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function GO(e, t, r) {
  return (t = XO(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function XO(e) {
  var t = ZO(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function ZO(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var vd = {
  curveBasisClosed: xw,
  curveBasisOpen: _w,
  curveBasis: ww,
  curveBumpX: ow,
  curveBumpY: lw,
  curveLinearClosed: Pw,
  curveLinear: jo,
  curveMonotoneX: Ow,
  curveMonotoneY: Aw,
  curveNatural: Sw,
  curveStep: Ew,
  curveStepAfter: jw,
  curveStepBefore: kw
}, Ua = (e) => ie(e.x) && ie(e.y), hd = (e) => e.base != null && Ua(e.base) && Ua(e), qn = (e) => e.x, Hn = (e) => e.y, QO = (e, t) => {
  if (typeof e == "function") return e;
  var r = "curve".concat(Ai(e));
  if ((r === "curveMonotone" || r === "curveBump") && t) {
    var n = vd["".concat(r).concat(t === "vertical" ? "Y" : "X")];
    if (n) return n;
  }
  return vd[r] || jo;
}, pd = {
  connectNulls: !1,
  type: "linear"
}, JO = (e) => {
  var { type: t = pd.type, points: r = [], baseLine: n, layout: i, connectNulls: a = pd.connectNulls } = e, o = QO(t, i), l = a ? r.filter(Ua) : r;
  if (Array.isArray(n)) {
    var u, s = r.map((f, d) => dd(dd({}, f), {}, { base: n[d] }));
    return i === "vertical" ? u = Ji().y(Hn).x1(qn).x0((f) => f.base.x) : u = Ji().x(qn).y1(Hn).y0((f) => f.base.y), u.defined(hd).curve(o)(a ? s.filter(hd) : s);
  }
  var c;
  return i === "vertical" && Z(n) ? c = Ji().y(Hn).x1(qn).x0(n) : Z(n) ? c = Ji().x(qn).y1(Hn).y0(n) : c = Bp().x(qn).y(Hn), c.defined(Ua).curve(o)(l);
}, yn = (e) => {
  var { className: t, points: r, path: n, pathRef: i } = e, a = xr();
  if ((!r || !r.length) && !n) return null;
  var o = {
    type: e.type,
    points: e.points,
    baseLine: e.baseLine,
    layout: e.layout || a,
    connectNulls: e.connectNulls
  }, l = r && r.length ? JO(o) : n;
  return /* @__PURE__ */ v.createElement("path", Mu({}, he(e), xs(e), {
    className: ne("recharts-curve", t),
    d: l === null ? void 0 : l,
    ref: i
  }));
}, eA = [
  "x",
  "y",
  "top",
  "left",
  "width",
  "height",
  "className"
];
function Tu() {
  return Tu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Tu.apply(null, arguments);
}
function md(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function tA(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? md(Object(r), !0).forEach(function(n) {
      rA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : md(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function rA(e, t, r) {
  return (t = nA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function nA(e) {
  var t = iA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function iA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function aA(e, t) {
  if (e == null) return {};
  var r, n, i = oA(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function oA(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var lA = (e, t, r, n, i, a) => "M".concat(e, ",").concat(i, "v").concat(n, "M").concat(a, ",").concat(t, "h").concat(r), uA = (e) => {
  var { x: t = 0, y: r = 0, top: n = 0, left: i = 0, width: a = 0, height: o = 0, className: l } = e, u = aA(e, eA), s = tA({
    x: t,
    y: r,
    top: n,
    left: i,
    width: a,
    height: o
  }, u);
  return !Z(t) || !Z(r) || !Z(a) || !Z(o) || !Z(n) || !Z(i) ? null : /* @__PURE__ */ v.createElement("path", Tu({}, Oe(s), {
    className: ne("recharts-cross", l),
    d: lA(t, r, a, o, n, i)
  }));
};
function sA(e, t, r, n) {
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
function yd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function gd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? yd(Object(r), !0).forEach(function(n) {
      cA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : yd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function cA(e, t, r) {
  return (t = fA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function fA(e) {
  var t = dA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function dA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var vA = (e) => e.replace(/([A-Z])/g, (t) => "-".concat(t.toLowerCase())), yy = (e, t, r) => e.map((n) => "".concat(vA(n), " ").concat(t, "ms ").concat(r)).join(","), hA = (e, t) => [Object.keys(e), Object.keys(t)].reduce((r, n) => r.filter((i) => n.includes(i))), pi = (e, t) => Object.keys(t).reduce((r, n) => gd(gd({}, r), {}, { [n]: e(n, t[n]) }), {});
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
function je(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? bd(Object(r), !0).forEach(function(n) {
      pA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : bd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function pA(e, t, r) {
  return (t = mA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function mA(e) {
  var t = yA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function yA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var qa = (e, t, r) => e + (t - e) * r, Du = (e) => {
  var { from: t, to: r } = e;
  return t !== r;
}, gy = (e, t, r) => {
  var n = pi((i, a) => {
    if (Du(a)) {
      var [o, l] = e(a.from, a.to, a.velocity);
      return je(je({}, a), {}, {
        from: o,
        velocity: l
      });
    }
    return a;
  }, t);
  return r < 1 ? pi((i, a) => Du(a) && n[i] != null ? je(je({}, a), {}, {
    velocity: qa(a.velocity, n[i].velocity, r),
    from: qa(a.from, n[i].from, r)
  }) : a, t) : gy(e, n, r - 1);
};
function gA(e, t, r, n, i, a) {
  var o, l = n.reduce((d, h) => je(je({}, d), {}, { [h]: {
    from: e[h],
    velocity: 0,
    to: t[h]
  } }), {}), u = () => pi((d, h) => h.from, l), s = () => !Object.values(l).filter(Du).length, c = null, f = (d) => {
    o || (o = d);
    var h = (d - o) / r.dt;
    l = gy(r, l, h), i(je(je(je({}, e), t), u())), o = d, s() || (c = a.setTimeout(f));
  };
  return () => (c = a.setTimeout(f), () => {
    var d;
    (d = c) === null || d === void 0 || d();
  });
}
function bA(e, t, r, n, i, a, o) {
  var l = null, u = i.reduce((f, d) => {
    var h = e[d], p = t[d];
    return h == null || p == null ? f : je(je({}, f), {}, { [d]: [h, p] });
  }, {}), s, c = (f) => {
    s || (s = f);
    var d = (f - s) / n, h = pi((y, g) => qa(...g, r(d)), u);
    if (a(je(je(je({}, e), t), h)), d < 1) l = o.setTimeout(c);
    else {
      var p = pi((y, g) => qa(...g, r(1)), u);
      a(je(je(je({}, e), t), p));
    }
  };
  return () => (l = o.setTimeout(c), () => {
    var f;
    (f = l) === null || f === void 0 || f();
  });
}
var wA = (e, t, r, n, i, a) => {
  var o = hA(e, t);
  return r == null ? () => (i(je(je({}, e), t)), () => {
  }) : r.isStepper === !0 ? gA(e, t, r, o, i, a) : bA(e, t, r, n, o, i, a);
};
var by = (e, t) => [
  0,
  3 * e,
  3 * t - 6 * e,
  3 * e - 3 * t + 1
], wy = (e, t) => e.map((r, n) => r * t ** n).reduce((r, n) => r + n), wd = (e, t) => (r) => wy(by(e, t), r), xA = (e, t) => (r) => wy([...by(e, t).map((n, i) => n * i).slice(1), 0], r), _A = (e) => {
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
}, PA = function() {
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
      var i = _A(r[0]);
      if (i) return i;
  }
  return r.length === 4 ? r : [
    0,
    0,
    1,
    1
  ];
}, OA = (e, t, r, n) => {
  var i = wd(e, r), a = wd(t, n), o = xA(e, r), l = (s) => s > 1 ? 1 : s < 0 ? 0 : s, u = (s) => {
    for (var c = s > 1 ? 1 : s, f = c, d = 0; d < 8; ++d) {
      var h = i(f) - c, p = o(f);
      if (Math.abs(h - c) < 1e-4 || p < 1e-4) return a(f);
      f = l(f - h / p);
    }
    return a(f);
  };
  return u.isStepper = !1, u;
}, xd = function() {
  return OA(...PA(...arguments));
}, AA = function() {
  var { stiff: t = 100, damping: r = 8, dt: n = 17 } = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, i = (a, o, l) => {
    var u = l + (-(a - o) * t - l * r) * n / 1e3, s = l * n / 1e3 + a;
    return Math.abs(s - o) < 1e-4 && Math.abs(u) < 1e-4 ? [o, 0] : [s, u];
  };
  return i.isStepper = !0, i.dt = n, i;
}, SA = (e) => {
  if (typeof e == "string") switch (e) {
    case "ease":
    case "ease-in-out":
    case "ease-out":
    case "ease-in":
    case "linear":
      return xd(e);
    case "spring":
      return AA();
    default:
      if (e.split("(")[0] === "cubic-bezier") return xd(e);
  }
  return typeof e == "function" ? e : null;
};
function EA(e) {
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
var kA = class {
  setTimeout(e) {
    var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0, r = performance.now(), n = null, i = (a) => {
      a - r >= t ? e(a) : typeof requestAnimationFrame == "function" && (n = requestAnimationFrame(i));
    };
    return n = requestAnimationFrame(i), () => {
      n != null && cancelAnimationFrame(n);
    };
  }
};
function jA() {
  return EA(new kA());
}
var CA = /* @__PURE__ */ (0, v.createContext)(jA);
function IA(e, t) {
  var r = (0, v.useContext)(CA);
  return (0, v.useMemo)(() => t ?? r(e), [
    e,
    t,
    r
  ]);
}
var MA = {
  begin: 0,
  duration: 1e3,
  easing: "ease",
  isActive: !0,
  canBegin: !0,
  onAnimationEnd: () => {
  },
  onAnimationStart: () => {
  }
}, _d = { t: 0 }, $l = { t: 1 };
function Gr(e) {
  var t = me(e, MA), { isActive: r, canBegin: n, duration: i, easing: a, begin: o, onAnimationEnd: l, onAnimationStart: u, children: s } = t, c = py(), f = r === "auto" ? !Cn.isSsr && !c : r, d = IA(t.animationId, t.animationManager), [h, p] = (0, v.useState)(f ? _d : $l), y = (0, v.useRef)(null);
  return (0, v.useEffect)(() => {
    f || p($l);
  }, [f]), (0, v.useEffect)(() => {
    if (!f || !n) return Ot;
    var g = wA(_d, $l, SA(a), i, p, d.getTimeoutController()), m = () => {
      y.current = g();
    };
    return d.start([
      u,
      o,
      m,
      i,
      l
    ]), () => {
      d.stop(), y.current && y.current(), l();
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
  ]), s(h.t);
}
function Xr(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "animation-", r = (0, v.useRef)(ui(t)), n = (0, v.useRef)(e);
  return n.current !== e && (r.current = ui(t), n.current = e), r.current;
}
var TA = ["radius"], DA = ["radius"], Pd, Od, Ad, Sd, Ed, kd, jd, Cd, Id, Md;
function Td(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Dd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Td(Object(r), !0).forEach(function(n) {
      NA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Td(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function NA(e, t, r) {
  return (t = $A(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function $A(e) {
  var t = LA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function LA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Ha() {
  return Ha = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ha.apply(null, arguments);
}
function Nd(e, t) {
  if (e == null) return {};
  var r, n, i = RA(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function RA(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Et(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var $d = (e, t, r, n, i) => {
  var a = dr(r), o = dr(n), l = Math.min(Math.abs(a) / 2, Math.abs(o) / 2), u = o >= 0 ? 1 : -1, s = a >= 0 ? 1 : -1, c = o >= 0 && a >= 0 || o < 0 && a < 0 ? 1 : 0, f;
  if (l > 0 && Array.isArray(i)) {
    for (var d = [
      0,
      0,
      0,
      0
    ], h = 0, p = 4; h < p; h++) {
      var y, g = (y = i[h]) !== null && y !== void 0 ? y : 0;
      d[h] = g > l ? l : g;
    }
    f = xe(Pd || (Pd = Et([
      "M",
      ",",
      ""
    ])), e, t + u * d[0]), d[0] > 0 && (f += xe(Od || (Od = Et([
      "A ",
      ",",
      ",0,0,",
      ",",
      ",",
      ""
    ])), d[0], d[0], c, e + s * d[0], t)), f += xe(Ad || (Ad = Et([
      "L ",
      ",",
      ""
    ])), e + r - s * d[1], t), d[1] > 0 && (f += xe(Sd || (Sd = Et([
      "A ",
      ",",
      ",0,0,",
      `,
        `,
      ",",
      ""
    ])), d[1], d[1], c, e + r, t + u * d[1])), f += xe(Ed || (Ed = Et([
      "L ",
      ",",
      ""
    ])), e + r, t + n - u * d[2]), d[2] > 0 && (f += xe(kd || (kd = Et([
      "A ",
      ",",
      ",0,0,",
      `,
        `,
      ",",
      ""
    ])), d[2], d[2], c, e + r - s * d[2], t + n)), f += xe(jd || (jd = Et([
      "L ",
      ",",
      ""
    ])), e + s * d[3], t + n), d[3] > 0 && (f += xe(Cd || (Cd = Et([
      "A ",
      ",",
      ",0,0,",
      `,
        `,
      ",",
      ""
    ])), d[3], d[3], c, e, t + n - u * d[3])), f += "Z";
  } else if (l > 0 && i === +i && i > 0) {
    var m = Math.min(l, i);
    f = xe(Id || (Id = Et([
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
    ])), e, t + u * m, m, m, c, e + s * m, t, e + r - s * m, t, m, m, c, e + r, t + u * m, e + r, t + n - u * m, m, m, c, e + r - s * m, t + n, e + s * m, t + n, m, m, c, e, t + n - u * m);
  } else f = xe(Md || (Md = Et([
    "M ",
    ",",
    " h ",
    " v ",
    " h ",
    " Z"
  ])), e, t, r, n, -r);
  return f;
}, Ld = {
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
}, xy = (e) => {
  var t = me(e, Ld), r = (0, v.useRef)(null), [n, i] = (0, v.useState)(-1);
  (0, v.useEffect)(() => {
    if (r.current && r.current.getTotalLength) try {
      var U = r.current.getTotalLength();
      U && i(U);
    } catch {
    }
  }, []);
  var { x: a, y: o, width: l, height: u, radius: s, className: c } = t, { animationEasing: f, animationDuration: d, animationBegin: h, isAnimationActive: p, isUpdateAnimationActive: y } = t, g = (0, v.useRef)(l), m = (0, v.useRef)(u), x = (0, v.useRef)(a), _ = (0, v.useRef)(o), P = Xr((0, v.useMemo)(() => ({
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
  var A = ne("recharts-rectangle", c);
  if (!y) {
    var O = Oe(t), { radius: j } = O, M = Nd(O, TA);
    return /* @__PURE__ */ v.createElement("path", Ha({}, M, {
      x: dr(a),
      y: dr(o),
      width: dr(l),
      height: dr(u),
      radius: typeof s == "number" ? s : void 0,
      className: A,
      d: $d(a, o, l, u, s)
    }));
  }
  var T = g.current, F = m.current, D = x.current, L = _.current, $ = "0px ".concat(n === -1 ? 1 : n, "px"), W = "".concat(n, "px ").concat(n, "px"), N = yy(["strokeDasharray"], d, typeof f == "string" ? f : Ld.animationEasing);
  return /* @__PURE__ */ v.createElement(Gr, {
    animationId: P,
    key: P,
    canBegin: n > 0,
    duration: d,
    easing: f,
    isActive: y,
    begin: h
  }, (U) => {
    var K = le(T, l, U), b = le(F, u, U), w = le(D, a, U), E = le(L, o, U);
    r.current && (g.current = K, m.current = b, x.current = w, _.current = E);
    var S;
    p ? U > 0 ? S = {
      transition: N,
      strokeDasharray: W
    } : S = { strokeDasharray: $ } : S = { strokeDasharray: W };
    var C = Oe(t), { radius: k } = C, R = Nd(C, DA);
    return /* @__PURE__ */ v.createElement("path", Ha({}, R, {
      radius: typeof s == "number" ? s : void 0,
      className: A,
      d: $d(w, E, K, b, s),
      ref: r,
      style: Dd(Dd({}, S), t.style)
    }));
  });
};
function Rd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Bd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Rd(Object(r), !0).forEach(function(n) {
      BA(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Rd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function BA(e, t, r) {
  return (t = zA(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function zA(e) {
  var t = FA(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function FA(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Va = Math.PI / 180, Ya = (e) => e * Math.PI / 180, KA = (e) => e * 180 / Math.PI, ce = (e, t, r, n) => ({
  x: e + Math.cos(-Va * n) * r,
  y: t + Math.sin(-Va * n) * r
}), _y = function(t, r) {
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
}, WA = (e, t) => {
  var { x: r, y: n } = e, { x: i, y: a } = t;
  return Math.sqrt((r - i) ** 2 + (n - a) ** 2);
}, UA = (e, t) => {
  var { x: r, y: n } = e, { cx: i, cy: a } = t, o = WA({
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
    angle: KA(u),
    angleInRadian: u
  };
}, qA = (e) => {
  var { startAngle: t, endAngle: r } = e, n = Math.floor(t / 360), i = Math.floor(r / 360), a = Math.min(n, i);
  return {
    startAngle: t - a * 360,
    endAngle: r - a * 360
  };
}, HA = (e, t) => {
  var { startAngle: r, endAngle: n } = t, i = Math.floor(r / 360), a = Math.floor(n / 360);
  return e + Math.min(i, a) * 360;
}, VA = (e, t) => {
  var { relativeX: r, relativeY: n } = e, { radius: i, angle: a } = UA({
    x: r,
    y: n
  }, t), { innerRadius: o, outerRadius: l } = t;
  if (i < o || i > l || i === 0) return null;
  var { startAngle: u, endAngle: s } = qA(t), c = a, f;
  if (u <= s) {
    for (; c > s; ) c -= 360;
    for (; c < u; ) c += 360;
    f = c >= u && c <= s;
  } else {
    for (; c > u; ) c -= 360;
    for (; c < s; ) c += 360;
    f = c >= s && c <= u;
  }
  return f ? Bd(Bd({}, t), {}, {
    radius: i,
    angle: HA(c, t)
  }) : null;
};
function Py(e) {
  var { cx: t, cy: r, radius: n, startAngle: i, endAngle: a } = e;
  return {
    points: [ce(t, r, n, i), ce(t, r, n, a)],
    cx: t,
    cy: r,
    radius: n,
    startAngle: i,
    endAngle: a
  };
}
var zd, Fd, Kd, Wd, Ud, qd, Hd;
function Nu() {
  return Nu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Nu.apply(null, arguments);
}
function Ir(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var YA = (e, t) => Ne(t - e) * Math.min(Math.abs(t - e), 359.999), la = (e) => {
  var { cx: t, cy: r, radius: n, angle: i, sign: a, isExternal: o, cornerRadius: l, cornerIsExternal: u } = e, s = l * (o ? 1 : -1) + n, c = Math.asin(l / s) / Va, f = u ? i : i + a * c, d = ce(t, r, s, f), h = ce(t, r, n, f), p = u ? i - a * c : i;
  return {
    center: d,
    circleTangency: h,
    lineTangency: ce(t, r, s * Math.cos(c * Va), p),
    theta: c
  };
}, Oy = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, startAngle: a, endAngle: o } = e, l = YA(a, o), u = a + l, s = ce(t, r, i, a), c = ce(t, r, i, u), f = xe(zd || (zd = Ir([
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
    var d = ce(t, r, n, a), h = ce(t, r, n, u);
    f += xe(Fd || (Fd = Ir([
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
    ])), h.x, h.y, n, n, +(Math.abs(l) > 180), +(a <= u), d.x, d.y);
  } else f += xe(Kd || (Kd = Ir([
    "L ",
    ",",
    " Z"
  ])), t, r);
  return f;
}, GA = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, cornerRadius: a, forceCornerRadius: o, cornerIsExternal: l, startAngle: u, endAngle: s } = e, c = Ne(s - u), { circleTangency: f, lineTangency: d, theta: h } = la({
    cx: t,
    cy: r,
    radius: i,
    angle: u,
    sign: c,
    cornerRadius: a,
    cornerIsExternal: l
  }), { circleTangency: p, lineTangency: y, theta: g } = la({
    cx: t,
    cy: r,
    radius: i,
    angle: s,
    sign: -c,
    cornerRadius: a,
    cornerIsExternal: l
  }), m = l ? Math.abs(u - s) : Math.abs(u - s) - h - g;
  if (m < 0)
    return o ? xe(Wd || (Wd = Ir([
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
    ])), d.x, d.y, a, a, a * 2, a, a, -a * 2) : Oy({
      cx: t,
      cy: r,
      innerRadius: n,
      outerRadius: i,
      startAngle: u,
      endAngle: s
    });
  var x = xe(Ud || (Ud = Ir([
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
  ])), d.x, d.y, a, a, +(c < 0), f.x, f.y, i, i, +(m > 180), +(c < 0), p.x, p.y, a, a, +(c < 0), y.x, y.y);
  if (n > 0) {
    var { circleTangency: _, lineTangency: P, theta: A } = la({
      cx: t,
      cy: r,
      radius: n,
      angle: u,
      sign: c,
      isExternal: !0,
      cornerRadius: a,
      cornerIsExternal: l
    }), { circleTangency: O, lineTangency: j, theta: M } = la({
      cx: t,
      cy: r,
      radius: n,
      angle: s,
      sign: -c,
      isExternal: !0,
      cornerRadius: a,
      cornerIsExternal: l
    }), T = l ? Math.abs(u - s) : Math.abs(u - s) - A - M;
    if (T < 0 && a === 0) return "".concat(x, "L").concat(t, ",").concat(r, "Z");
    x += xe(qd || (qd = Ir([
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
    ])), j.x, j.y, a, a, +(c < 0), O.x, O.y, n, n, +(T > 180), +(c > 0), _.x, _.y, a, a, +(c < 0), P.x, P.y);
  } else x += xe(Hd || (Hd = Ir([
    "L",
    ",",
    "Z"
  ])), t, r);
  return x;
}, XA = {
  cx: 0,
  cy: 0,
  innerRadius: 0,
  outerRadius: 0,
  startAngle: 0,
  endAngle: 0,
  cornerRadius: 0,
  forceCornerRadius: !1,
  cornerIsExternal: !1
}, Ay = (e) => {
  var t = me(e, XA), { cx: r, cy: n, innerRadius: i, outerRadius: a, cornerRadius: o, forceCornerRadius: l, cornerIsExternal: u, startAngle: s, endAngle: c, className: f } = t;
  if (a < i || s === c) return null;
  var d = ne("recharts-sector", f), h = a - i, p = Ue(o, h, 0, !0), y;
  return p > 0 && Math.abs(s - c) < 360 ? y = GA({
    cx: r,
    cy: n,
    innerRadius: i,
    outerRadius: a,
    cornerRadius: Math.min(p, h / 2),
    forceCornerRadius: l,
    cornerIsExternal: u,
    startAngle: s,
    endAngle: c
  }) : y = Oy({
    cx: r,
    cy: n,
    innerRadius: i,
    outerRadius: a,
    startAngle: s,
    endAngle: c
  }), /* @__PURE__ */ v.createElement("path", Nu({}, Oe(t), {
    className: d,
    d: y
  }));
};
function ZA(e, t, r) {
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
  if (nm(t)) {
    if (e === "centric") {
      var { cx: n, cy: i, innerRadius: a, outerRadius: o, angle: l } = t, u = ce(n, i, a, l), s = ce(n, i, o, l);
      return [{
        x: u.x,
        y: u.y
      }, {
        x: s.x,
        y: s.y
      }];
    }
    return Py(t);
  }
}
var QA = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = pm();
  function r(n) {
    return t.isSymbol(n) ? NaN : Number(n);
  }
  e.toNumber = r;
})), JA = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = QA();
  function r(n) {
    return n ? (n = t.toNumber(n), n === 1 / 0 || n === -1 / 0 ? (n < 0 ? -1 : 1) * Number.MAX_VALUE : n === n ? n : 0) : n === 0 ? n : 0;
  }
  e.toFinite = r;
})), eS = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = mm(), r = JA();
  function n(i, a, o) {
    o && typeof o != "number" && t.isIterateeCall(i, a, o) && (a = o = void 0), i = r.toFinite(i), a === void 0 ? (a = i, i = 0) : a = r.toFinite(a), o = o === void 0 ? i < a ? 1 : -1 : r.toFinite(o);
    const l = Math.max(Math.ceil((a - i) / (o || 1)), 0), u = new Array(l);
    for (let s = 0; s < l; s++)
      u[s] = i, i += o;
    return u;
  }
  e.range = n;
})), tS = /* @__PURE__ */ J(((e, t) => {
  t.exports = eS().range;
})), Sy = /* @__PURE__ */ nt(tS()), At = (e) => e.chartData, In = I([At], (e) => {
  var t = e.chartData != null ? e.chartData.length - 1 : 0;
  return {
    chartData: e.chartData,
    computedData: e.computedData,
    dataEndIndex: t,
    dataStartIndex: 0
  };
}), Ci = (e, t, r, n) => n ? In(e) : At(e), Ey = (e, t, r) => r ? In(e) : At(e), rS = I([Ci], (e) => {
  var { chartData: t, dataStartIndex: r, dataEndIndex: n } = e;
  return t != null ? t.slice(r, n + 1) : [];
}), nS = I([In], (e) => {
  var { chartData: t, dataStartIndex: r, dataEndIndex: n } = e;
  return t != null ? t.slice(r, n + 1) : [];
}), iS = I([At], (e) => {
  var { chartData: t, dataStartIndex: r, dataEndIndex: n } = e;
  return t != null ? t.slice(r, n + 1) : [];
});
function It(e) {
  if (Array.isArray(e) && e.length === 2) {
    var [t, r] = e;
    if (ie(t) && ie(r)) return !0;
  }
  return !1;
}
function Vd(e, t, r) {
  return r ? e : [Math.min(e[0], t[0]), Math.max(e[1], t[1])];
}
function ky(e, t) {
  if (t && typeof e != "function" && Array.isArray(e) && e.length === 2) {
    var [r, n] = e, i, a;
    if (ie(r)) i = r;
    else if (typeof r == "function") return;
    if (ie(n)) a = n;
    else if (typeof n == "function") return;
    var o = [i, a];
    if (It(o)) return o;
  }
}
function aS(e, t, r) {
  if (!(!r && t == null)) {
    if (typeof e == "function" && t != null) try {
      var n = e(t, r);
      if (It(n)) return Vd(n, t, r);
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
      else if (typeof i == "string" && Hf.test(i)) {
        var u = Hf.exec(i);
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
      else if (typeof a == "string" && Vf.test(a)) {
        var c = Vf.exec(a);
        if (c == null || c[1] == null || t == null) l = void 0;
        else {
          var f = +c[1];
          l = t[1] + f;
        }
      } else l = t?.[1];
      var d = [o, l];
      if (It(d))
        return t == null ? d : Vd(d, t, r);
    }
  }
}
var oS = /* @__PURE__ */ J(((e, t) => {
  (function(r) {
    "use strict";
    var n = 1e9, i = {
      precision: 20,
      rounding: 4,
      toExpNeg: -7,
      toExpPos: 21,
      LN10: "2.302585092994045684017991454684364207601101488628772976033327900967572609677352480235997205089598298341967784042286"
    }, a = !0, o = "[DecimalError] ", l = o + "Invalid argument: ", u = o + "Exponent out of range: ", s = Math.floor, c = Math.pow, f = /^(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i, d, h = 1e7, p = 7, y = 9007199254740991, g = s(y / p), m = {};
    m.absoluteValue = m.abs = function() {
      var b = new this.constructor(this);
      return b.s && (b.s = 1), b;
    }, m.comparedTo = m.cmp = function(b) {
      var w, E, S, C, k = this;
      if (b = new k.constructor(b), k.s !== b.s) return k.s || -b.s;
      if (k.e !== b.e) return k.e > b.e ^ k.s < 0 ? 1 : -1;
      for (S = k.d.length, C = b.d.length, w = 0, E = S < C ? S : C; w < E; ++w) if (k.d[w] !== b.d[w]) return k.d[w] > b.d[w] ^ k.s < 0 ? 1 : -1;
      return S === C ? 0 : S > C ^ k.s < 0 ? 1 : -1;
    }, m.decimalPlaces = m.dp = function() {
      var b = this, w = b.d.length - 1, E = (w - b.e) * p;
      if (w = b.d[w], w) for (; w % 10 == 0; w /= 10) E--;
      return E < 0 ? 0 : E;
    }, m.dividedBy = m.div = function(b) {
      return A(this, new this.constructor(b));
    }, m.dividedToIntegerBy = m.idiv = function(b) {
      var w = this, E = w.constructor;
      return L(A(w, new E(b), 0, 1), E.precision);
    }, m.equals = m.eq = function(b) {
      return !this.cmp(b);
    }, m.exponent = function() {
      return j(this);
    }, m.greaterThan = m.gt = function(b) {
      return this.cmp(b) > 0;
    }, m.greaterThanOrEqualTo = m.gte = function(b) {
      return this.cmp(b) >= 0;
    }, m.isInteger = m.isint = function() {
      return this.e > this.d.length - 2;
    }, m.isNegative = m.isneg = function() {
      return this.s < 0;
    }, m.isPositive = m.ispos = function() {
      return this.s > 0;
    }, m.isZero = function() {
      return this.s === 0;
    }, m.lessThan = m.lt = function(b) {
      return this.cmp(b) < 0;
    }, m.lessThanOrEqualTo = m.lte = function(b) {
      return this.cmp(b) < 1;
    }, m.logarithm = m.log = function(b) {
      var w, E = this, S = E.constructor, C = S.precision, k = C + 5;
      if (b === void 0) b = new S(10);
      else if (b = new S(b), b.s < 1 || b.eq(d)) throw Error(o + "NaN");
      if (E.s < 1) throw Error(o + (E.s ? "NaN" : "-Infinity"));
      return E.eq(d) ? new S(0) : (a = !1, w = A(F(E, k), F(b, k), k), a = !0, L(w, C));
    }, m.minus = m.sub = function(b) {
      var w = this;
      return b = new w.constructor(b), w.s == b.s ? $(w, b) : x(w, (b.s = -b.s, b));
    }, m.modulo = m.mod = function(b) {
      var w, E = this, S = E.constructor, C = S.precision;
      if (b = new S(b), !b.s) throw Error(o + "NaN");
      return E.s ? (a = !1, w = A(E, b, 0, 1).times(b), a = !0, E.minus(w)) : L(new S(E), C);
    }, m.naturalExponential = m.exp = function() {
      return O(this);
    }, m.naturalLogarithm = m.ln = function() {
      return F(this);
    }, m.negated = m.neg = function() {
      var b = new this.constructor(this);
      return b.s = -b.s || 0, b;
    }, m.plus = m.add = function(b) {
      var w = this;
      return b = new w.constructor(b), w.s == b.s ? x(w, b) : $(w, (b.s = -b.s, b));
    }, m.precision = m.sd = function(b) {
      var w, E, S, C = this;
      if (b !== void 0 && b !== !!b && b !== 1 && b !== 0) throw Error(l + b);
      if (w = j(C) + 1, S = C.d.length - 1, E = S * p + 1, S = C.d[S], S) {
        for (; S % 10 == 0; S /= 10) E--;
        for (S = C.d[0]; S >= 10; S /= 10) E++;
      }
      return b && w > E ? w : E;
    }, m.squareRoot = m.sqrt = function() {
      var b, w, E, S, C, k, R, z = this, q = z.constructor;
      if (z.s < 1) {
        if (!z.s) return new q(0);
        throw Error(o + "NaN");
      }
      for (b = j(z), a = !1, C = Math.sqrt(+z), C == 0 || C == 1 / 0 ? (w = P(z.d), (w.length + b) % 2 == 0 && (w += "0"), C = Math.sqrt(w), b = s((b + 1) / 2) - (b < 0 || b % 2), C == 1 / 0 ? w = "5e" + b : (w = C.toExponential(), w = w.slice(0, w.indexOf("e") + 1) + b), S = new q(w)) : S = new q(C.toString()), E = q.precision, C = R = E + 3; ; )
        if (k = S, S = k.plus(A(z, k, R + 2)).times(0.5), P(k.d).slice(0, R) === (w = P(S.d)).slice(0, R)) {
          if (w = w.slice(R - 3, R + 1), C == R && w == "4999") {
            if (L(k, E + 1, 0), k.times(k).eq(z)) {
              S = k;
              break;
            }
          } else if (w != "9999") break;
          R += 4;
        }
      return a = !0, L(S, E);
    }, m.times = m.mul = function(b) {
      var w, E, S, C, k, R, z, q, X, Y = this, B = Y.constructor, V = Y.d, Q = (b = new B(b)).d;
      if (!Y.s || !b.s) return new B(0);
      for (b.s *= Y.s, E = Y.e + b.e, q = V.length, X = Q.length, q < X && (k = V, V = Q, Q = k, R = q, q = X, X = R), k = [], R = q + X, S = R; S--; ) k.push(0);
      for (S = X; --S >= 0; ) {
        for (w = 0, C = q + S; C > S; )
          z = k[C] + Q[S] * V[C - S - 1] + w, k[C--] = z % h | 0, w = z / h | 0;
        k[C] = (k[C] + w) % h | 0;
      }
      for (; !k[--R]; ) k.pop();
      return w ? ++E : k.shift(), b.d = k, b.e = E, a ? L(b, B.precision) : b;
    }, m.toDecimalPlaces = m.todp = function(b, w) {
      var E = this, S = E.constructor;
      return E = new S(E), b === void 0 ? E : (_(b, 0, n), w === void 0 ? w = S.rounding : _(w, 0, 8), L(E, b + j(E) + 1, w));
    }, m.toExponential = function(b, w) {
      var E, S = this, C = S.constructor;
      return b === void 0 ? E = W(S, !0) : (_(b, 0, n), w === void 0 ? w = C.rounding : _(w, 0, 8), S = L(new C(S), b + 1, w), E = W(S, !0, b + 1)), E;
    }, m.toFixed = function(b, w) {
      var E, S, C = this, k = C.constructor;
      return b === void 0 ? W(C) : (_(b, 0, n), w === void 0 ? w = k.rounding : _(w, 0, 8), S = L(new k(C), b + j(C) + 1, w), E = W(S.abs(), !1, b + j(S) + 1), C.isneg() && !C.isZero() ? "-" + E : E);
    }, m.toInteger = m.toint = function() {
      var b = this, w = b.constructor;
      return L(new w(b), j(b) + 1, w.rounding);
    }, m.toNumber = function() {
      return +this;
    }, m.toPower = m.pow = function(b) {
      var w, E, S, C, k, R, z = this, q = z.constructor, X = 12, Y = +(b = new q(b));
      if (!b.s) return new q(d);
      if (z = new q(z), !z.s) {
        if (b.s < 1) throw Error(o + "Infinity");
        return z;
      }
      if (z.eq(d)) return z;
      if (S = q.precision, b.eq(d)) return L(z, S);
      if (w = b.e, E = b.d.length - 1, R = w >= E, k = z.s, R) {
        if ((E = Y < 0 ? -Y : Y) <= y) {
          for (C = new q(d), w = Math.ceil(S / p + 4), a = !1; E % 2 && (C = C.times(z), N(C.d, w)), E = s(E / 2), E !== 0; )
            z = z.times(z), N(z.d, w);
          return a = !0, b.s < 0 ? new q(d).div(C) : L(C, S);
        }
      } else if (k < 0) throw Error(o + "NaN");
      return k = k < 0 && b.d[Math.max(w, E)] & 1 ? -1 : 1, z.s = 1, a = !1, C = b.times(F(z, S + X)), a = !0, C = O(C), C.s = k, C;
    }, m.toPrecision = function(b, w) {
      var E, S, C = this, k = C.constructor;
      return b === void 0 ? (E = j(C), S = W(C, E <= k.toExpNeg || E >= k.toExpPos)) : (_(b, 1, n), w === void 0 ? w = k.rounding : _(w, 0, 8), C = L(new k(C), b, w), E = j(C), S = W(C, b <= E || E <= k.toExpNeg, b)), S;
    }, m.toSignificantDigits = m.tosd = function(b, w) {
      var E = this, S = E.constructor;
      return b === void 0 ? (b = S.precision, w = S.rounding) : (_(b, 1, n), w === void 0 ? w = S.rounding : _(w, 0, 8)), L(new S(E), b, w);
    }, m.toString = m.valueOf = m.val = m.toJSON = function() {
      var b = this, w = j(b), E = b.constructor;
      return W(b, w <= E.toExpNeg || w >= E.toExpPos);
    };
    function x(b, w) {
      var E, S, C, k, R, z, q, X, Y = b.constructor, B = Y.precision;
      if (!b.s || !w.s)
        return w.s || (w = new Y(b)), a ? L(w, B) : w;
      if (q = b.d, X = w.d, R = b.e, C = w.e, q = q.slice(), k = R - C, k) {
        for (k < 0 ? (S = q, k = -k, z = X.length) : (S = X, C = R, z = q.length), R = Math.ceil(B / p), z = R > z ? R + 1 : z + 1, k > z && (k = z, S.length = 1), S.reverse(); k--; ) S.push(0);
        S.reverse();
      }
      for (z = q.length, k = X.length, z - k < 0 && (k = z, S = X, X = q, q = S), E = 0; k; )
        E = (q[--k] = q[k] + X[k] + E) / h | 0, q[k] %= h;
      for (E && (q.unshift(E), ++C), z = q.length; q[--z] == 0; ) q.pop();
      return w.d = q, w.e = C, a ? L(w, B) : w;
    }
    function _(b, w, E) {
      if (b !== ~~b || b < w || b > E) throw Error(l + b);
    }
    function P(b) {
      var w, E, S, C = b.length - 1, k = "", R = b[0];
      if (C > 0) {
        for (k += R, w = 1; w < C; w++)
          S = b[w] + "", E = p - S.length, E && (k += T(E)), k += S;
        R = b[w], S = R + "", E = p - S.length, E && (k += T(E));
      } else if (R === 0) return "0";
      for (; R % 10 === 0; ) R /= 10;
      return k + R;
    }
    var A = /* @__PURE__ */ (function() {
      function b(S, C) {
        var k, R = 0, z = S.length;
        for (S = S.slice(); z--; )
          k = S[z] * C + R, S[z] = k % h | 0, R = k / h | 0;
        return R && S.unshift(R), S;
      }
      function w(S, C, k, R) {
        var z, q;
        if (k != R) q = k > R ? 1 : -1;
        else for (z = q = 0; z < k; z++) if (S[z] != C[z]) {
          q = S[z] > C[z] ? 1 : -1;
          break;
        }
        return q;
      }
      function E(S, C, k) {
        for (var R = 0; k--; )
          S[k] -= R, R = S[k] < C[k] ? 1 : 0, S[k] = R * h + S[k] - C[k];
        for (; !S[0] && S.length > 1; ) S.shift();
      }
      return function(S, C, k, R) {
        var z, q, X, Y, B, V, Q, H, te, ee, De, we, vt, Or, Gi, El, ht, Xi, Zi = S.constructor, j1 = S.s == C.s ? 1 : -1, St = S.d, Ae = C.d;
        if (!S.s) return new Zi(S);
        if (!C.s) throw Error(o + "Division by zero");
        for (q = S.e - C.e, ht = Ae.length, Gi = St.length, Q = new Zi(j1), H = Q.d = [], X = 0; Ae[X] == (St[X] || 0); ) ++X;
        if (Ae[X] > (St[X] || 0) && --q, k == null ? we = k = Zi.precision : R ? we = k + (j(S) - j(C)) + 1 : we = k, we < 0) return new Zi(0);
        if (we = we / p + 2 | 0, X = 0, ht == 1)
          for (Y = 0, Ae = Ae[0], we++; (X < Gi || Y) && we--; X++)
            vt = Y * h + (St[X] || 0), H[X] = vt / Ae | 0, Y = vt % Ae | 0;
        else {
          for (Y = h / (Ae[0] + 1) | 0, Y > 1 && (Ae = b(Ae, Y), St = b(St, Y), ht = Ae.length, Gi = St.length), Or = ht, te = St.slice(0, ht), ee = te.length; ee < ht; ) te[ee++] = 0;
          Xi = Ae.slice(), Xi.unshift(0), El = Ae[0], Ae[1] >= h / 2 && ++El;
          do
            Y = 0, z = w(Ae, te, ht, ee), z < 0 ? (De = te[0], ht != ee && (De = De * h + (te[1] || 0)), Y = De / El | 0, Y > 1 ? (Y >= h && (Y = h - 1), B = b(Ae, Y), V = B.length, ee = te.length, z = w(B, te, V, ee), z == 1 && (Y--, E(B, ht < V ? Xi : Ae, V))) : (Y == 0 && (z = Y = 1), B = Ae.slice()), V = B.length, V < ee && B.unshift(0), E(te, B, ee), z == -1 && (ee = te.length, z = w(Ae, te, ht, ee), z < 1 && (Y++, E(te, ht < ee ? Xi : Ae, ee))), ee = te.length) : z === 0 && (Y++, te = [0]), H[X++] = Y, z && te[0] ? te[ee++] = St[Or] || 0 : (te = [St[Or]], ee = 1);
          while ((Or++ < Gi || te[0] !== void 0) && we--);
        }
        return H[0] || H.shift(), Q.e = q, L(Q, R ? k + j(Q) + 1 : k);
      };
    })();
    function O(b, w) {
      var E, S, C, k, R, z, q = 0, X = 0, Y = b.constructor, B = Y.precision;
      if (j(b) > 16) throw Error(u + j(b));
      if (!b.s) return new Y(d);
      for (w == null ? (a = !1, z = B) : z = w, R = new Y(0.03125); b.abs().gte(0.1); )
        b = b.times(R), X += 5;
      for (S = Math.log(c(2, X)) / Math.LN10 * 2 + 5 | 0, z += S, E = C = k = new Y(d), Y.precision = z; ; ) {
        if (C = L(C.times(b), z), E = E.times(++q), R = k.plus(A(C, E, z)), P(R.d).slice(0, z) === P(k.d).slice(0, z)) {
          for (; X--; ) k = L(k.times(k), z);
          return Y.precision = B, w == null ? (a = !0, L(k, B)) : k;
        }
        k = R;
      }
    }
    function j(b) {
      for (var w = b.e * p, E = b.d[0]; E >= 10; E /= 10) w++;
      return w;
    }
    function M(b, w, E) {
      if (w > b.LN10.sd())
        throw a = !0, E && (b.precision = E), Error(o + "LN10 precision limit exceeded");
      return L(new b(b.LN10), w);
    }
    function T(b) {
      for (var w = ""; b--; ) w += "0";
      return w;
    }
    function F(b, w) {
      var E, S, C, k, R, z, q, X, Y, B = 1, V = 10, Q = b, H = Q.d, te = Q.constructor, ee = te.precision;
      if (Q.s < 1) throw Error(o + (Q.s ? "NaN" : "-Infinity"));
      if (Q.eq(d)) return new te(0);
      if (w == null ? (a = !1, X = ee) : X = w, Q.eq(10))
        return w == null && (a = !0), M(te, X);
      if (X += V, te.precision = X, E = P(H), S = E.charAt(0), k = j(Q), Math.abs(k) < 15e14) {
        for (; S < 7 && S != 1 || S == 1 && E.charAt(1) > 3; )
          Q = Q.times(b), E = P(Q.d), S = E.charAt(0), B++;
        k = j(Q), S > 1 ? (Q = new te("0." + E), k++) : Q = new te(S + "." + E.slice(1));
      } else
        return q = M(te, X + 2, ee).times(k + ""), Q = F(new te(S + "." + E.slice(1)), X - V).plus(q), te.precision = ee, w == null ? (a = !0, L(Q, ee)) : Q;
      for (z = R = Q = A(Q.minus(d), Q.plus(d), X), Y = L(Q.times(Q), X), C = 3; ; ) {
        if (R = L(R.times(Y), X), q = z.plus(A(R, new te(C), X)), P(q.d).slice(0, X) === P(z.d).slice(0, X))
          return z = z.times(2), k !== 0 && (z = z.plus(M(te, X + 2, ee).times(k + ""))), z = A(z, new te(B), X), te.precision = ee, w == null ? (a = !0, L(z, ee)) : z;
        z = q, C += 2;
      }
    }
    function D(b, w) {
      var E, S, C;
      for ((E = w.indexOf(".")) > -1 && (w = w.replace(".", "")), (S = w.search(/e/i)) > 0 ? (E < 0 && (E = S), E += +w.slice(S + 1), w = w.substring(0, S)) : E < 0 && (E = w.length), S = 0; w.charCodeAt(S) === 48; ) ++S;
      for (C = w.length; w.charCodeAt(C - 1) === 48; ) --C;
      if (w = w.slice(S, C), w) {
        if (C -= S, E = E - S - 1, b.e = s(E / p), b.d = [], S = (E + 1) % p, E < 0 && (S += p), S < C) {
          for (S && b.d.push(+w.slice(0, S)), C -= p; S < C; ) b.d.push(+w.slice(S, S += p));
          w = w.slice(S), S = p - w.length;
        } else S -= C;
        for (; S--; ) w += "0";
        if (b.d.push(+w), a && (b.e > g || b.e < -g)) throw Error(u + E);
      } else
        b.s = 0, b.e = 0, b.d = [0];
      return b;
    }
    function L(b, w, E) {
      var S, C, k, R, z, q, X, Y, B = b.d;
      for (R = 1, k = B[0]; k >= 10; k /= 10) R++;
      if (S = w - R, S < 0)
        S += p, C = w, X = B[Y = 0];
      else {
        if (Y = Math.ceil((S + 1) / p), k = B.length, Y >= k) return b;
        for (X = k = B[Y], R = 1; k >= 10; k /= 10) R++;
        S %= p, C = S - p + R;
      }
      if (E !== void 0 && (k = c(10, R - C - 1), z = X / k % 10 | 0, q = w < 0 || B[Y + 1] !== void 0 || X % k, q = E < 4 ? (z || q) && (E == 0 || E == (b.s < 0 ? 3 : 2)) : z > 5 || z == 5 && (E == 4 || q || E == 6 && (S > 0 ? C > 0 ? X / c(10, R - C) : 0 : B[Y - 1]) % 10 & 1 || E == (b.s < 0 ? 8 : 7))), w < 1 || !B[0])
        return q ? (k = j(b), B.length = 1, w = w - k - 1, B[0] = c(10, (p - w % p) % p), b.e = s(-w / p) || 0) : (B.length = 1, B[0] = b.e = b.s = 0), b;
      if (S == 0 ? (B.length = Y, k = 1, Y--) : (B.length = Y + 1, k = c(10, p - S), B[Y] = C > 0 ? (X / c(10, R - C) % c(10, C) | 0) * k : 0), q) for (; ; ) if (Y == 0) {
        (B[0] += k) == h && (B[0] = 1, ++b.e);
        break;
      } else {
        if (B[Y] += k, B[Y] != h) break;
        B[Y--] = 0, k = 1;
      }
      for (S = B.length; B[--S] === 0; ) B.pop();
      if (a && (b.e > g || b.e < -g)) throw Error(u + j(b));
      return b;
    }
    function $(b, w) {
      var E, S, C, k, R, z, q, X, Y, B, V = b.constructor, Q = V.precision;
      if (!b.s || !w.s)
        return w.s ? w.s = -w.s : w = new V(b), a ? L(w, Q) : w;
      if (q = b.d, B = w.d, S = w.e, X = b.e, q = q.slice(), R = X - S, R) {
        for (Y = R < 0, Y ? (E = q, R = -R, z = B.length) : (E = B, S = X, z = q.length), C = Math.max(Math.ceil(Q / p), z) + 2, R > C && (R = C, E.length = 1), E.reverse(), C = R; C--; ) E.push(0);
        E.reverse();
      } else {
        for (C = q.length, z = B.length, Y = C < z, Y && (z = C), C = 0; C < z; C++) if (q[C] != B[C]) {
          Y = q[C] < B[C];
          break;
        }
        R = 0;
      }
      for (Y && (E = q, q = B, B = E, w.s = -w.s), z = q.length, C = B.length - z; C > 0; --C) q[z++] = 0;
      for (C = B.length; C > R; ) {
        if (q[--C] < B[C]) {
          for (k = C; k && q[--k] === 0; ) q[k] = h - 1;
          --q[k], q[C] += h;
        }
        q[C] -= B[C];
      }
      for (; q[--z] === 0; ) q.pop();
      for (; q[0] === 0; q.shift()) --S;
      return q[0] ? (w.d = q, w.e = S, a ? L(w, Q) : w) : new V(0);
    }
    function W(b, w, E) {
      var S, C = j(b), k = P(b.d), R = k.length;
      return w ? (E && (S = E - R) > 0 ? k = k.charAt(0) + "." + k.slice(1) + T(S) : R > 1 && (k = k.charAt(0) + "." + k.slice(1)), k = k + (C < 0 ? "e" : "e+") + C) : C < 0 ? (k = "0." + T(-C - 1) + k, E && (S = E - R) > 0 && (k += T(S))) : C >= R ? (k += T(C + 1 - R), E && (S = E - C - 1) > 0 && (k = k + "." + T(S))) : ((S = C + 1) < R && (k = k.slice(0, S) + "." + k.slice(S)), E && (S = E - R) > 0 && (C + 1 === R && (k += "."), k += T(S))), b.s < 0 ? "-" + k : k;
    }
    function N(b, w) {
      if (b.length > w)
        return b.length = w, !0;
    }
    function U(b) {
      var w, E, S;
      function C(k) {
        var R = this;
        if (!(R instanceof C)) return new C(k);
        if (R.constructor = C, k instanceof C) {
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
      if (C.prototype = m, C.ROUND_UP = 0, C.ROUND_DOWN = 1, C.ROUND_CEIL = 2, C.ROUND_FLOOR = 3, C.ROUND_HALF_UP = 4, C.ROUND_HALF_DOWN = 5, C.ROUND_HALF_EVEN = 6, C.ROUND_HALF_CEIL = 7, C.ROUND_HALF_FLOOR = 8, C.clone = U, C.config = C.set = K, b === void 0 && (b = {}), b)
        for (S = [
          "precision",
          "rounding",
          "toExpNeg",
          "toExpPos",
          "LN10"
        ], w = 0; w < S.length; ) b.hasOwnProperty(E = S[w++]) || (b[E] = this[E]);
      return C.config(b), C;
    }
    function K(b) {
      if (!b || typeof b != "object") throw Error(o + "Object expected");
      var w, E, S, C = [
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
      for (w = 0; w < C.length; w += 3) if ((S = b[E = C[w]]) !== void 0) if (s(S) === S && S >= C[w + 1] && S <= C[w + 2]) this[E] = S;
      else throw Error(l + E + ": " + S);
      if ((S = b[E = "LN10"]) !== void 0) if (S == Math.LN10) this[E] = new this(S);
      else throw Error(l + E + ": " + S);
      return this;
    }
    i = U(i), i.default = i.Decimal = i, d = new i(1), typeof define == "function" && define.amd ? define(function() {
      return i;
    }) : typeof t < "u" && t.exports ? t.exports = i : (r || (r = typeof self < "u" && self && self.self == self ? self : Function("return this")()), r.Decimal = i);
  })(e);
})), oe = /* @__PURE__ */ nt(oS());
function jy(e) {
  var t;
  return e === 0 ? t = 1 : t = Math.floor(new oe.default(e).abs().log(10).toNumber()) + 1, t;
}
function Cy(e, t, r) {
  for (var n = new oe.default(e), i = 0, a = []; n.lt(t) && i < 1e5; )
    a.push(n.toNumber()), n = n.add(r), i++;
  return a;
}
var Iy = (e) => {
  var [t, r] = e, [n, i] = [t, r];
  return t > r && ([n, i] = [r, t]), [n, i];
}, zs = (e, t, r) => {
  if (e.lte(0)) return new oe.default(0);
  var n = jy(e.toNumber()), i = new oe.default(10).pow(n), a = e.div(i), o = n !== 1 ? 0.05 : 0.1, l = new oe.default(Math.ceil(a.div(o).toNumber())).add(r).mul(o).mul(i);
  return t ? new oe.default(l.toNumber()) : new oe.default(Math.ceil(l.toNumber()));
}, My = (e, t, r) => {
  var n;
  if (e.lte(0)) return new oe.default(0);
  var i = [
    1,
    2,
    2.5,
    5
  ], a = e.toNumber(), o = Math.floor(new oe.default(a).abs().log(10).toNumber()), l = new oe.default(10).pow(o), u = e.div(l).toNumber(), s = i.findIndex((d) => d >= u - 1e-10);
  if (s === -1 && (l = l.mul(10), s = 0), s += r, s >= i.length) {
    var c = Math.floor(s / i.length);
    s %= i.length, l = l.mul(new oe.default(10).pow(c));
  }
  var f = new oe.default((n = i[s]) !== null && n !== void 0 ? n : 1).mul(l);
  return t ? f : new oe.default(Math.ceil(f.toNumber()));
}, lS = (e, t, r) => {
  var n = new oe.default(1), i = new oe.default(e);
  if (!i.isint() && r) {
    var a = Math.abs(e);
    a < 1 ? (n = new oe.default(10).pow(jy(e) - 1), i = new oe.default(Math.floor(i.div(n).toNumber())).mul(n)) : a > 1 && (i = new oe.default(Math.floor(e)));
  } else e === 0 ? i = new oe.default(Math.floor((t - 1) / 2)) : r || (i = new oe.default(Math.floor(e)));
  for (var o = Math.floor((t - 1) / 2), l = [], u = 0; u < t; u++) l.push(i.add(new oe.default(u - o).mul(n)).toNumber());
  return l;
}, Ty = function(t, r, n, i) {
  var a = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : 0, o = arguments.length > 5 && arguments[5] !== void 0 ? arguments[5] : zs;
  if (!Number.isFinite((r - t) / (n - 1))) return {
    step: new oe.default(0),
    tickMin: new oe.default(0),
    tickMax: new oe.default(0)
  };
  var l = o(new oe.default(r).sub(t).div(n - 1), i, a), u;
  t <= 0 && r >= 0 ? u = new oe.default(0) : (u = new oe.default(t).add(r).div(2), u = u.sub(new oe.default(u).mod(l)));
  var s = Math.ceil(u.sub(t).div(l).toNumber()), c = Math.ceil(new oe.default(r).sub(u).div(l).toNumber()), f = s + c + 1;
  return f > n ? Ty(t, r, n, i, a + 1, o) : (f < n && (c = r > 0 ? c + (n - f) : c, s = r > 0 ? s : s + (n - f)), {
    step: l,
    tickMin: u.sub(new oe.default(s).mul(l)),
    tickMax: u.add(new oe.default(c).mul(l))
  });
}, Yd = function(t) {
  var [r, n] = t, i = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 6, a = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0, o = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : "auto", l = Math.max(i, 2), [u, s] = Iy([r, n]);
  if (u === -1 / 0 || s === 1 / 0) {
    var c = s === 1 / 0 ? [u, ...Array(i - 1).fill(1 / 0)] : [...Array(i - 1).fill(-1 / 0), s];
    return r > n ? c.reverse() : c;
  }
  if (u === s) return lS(u, i, a);
  var { step: f, tickMin: d, tickMax: h } = Ty(u, s, l, a, 0, o === "snap125" ? My : zs), p = Cy(d, h.add(new oe.default(0.1).mul(f)), f);
  return r > n ? p.reverse() : p;
}, Gd = function(t, r) {
  var [n, i] = t, a = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0, o = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : "auto", [l, u] = Iy([n, i]);
  if (l === -1 / 0 || u === 1 / 0) return [n, i];
  if (l === u) return [l];
  var s = o === "snap125" ? My : zs, c = Math.max(r, 2), f = s(new oe.default(u).sub(l).div(c - 1), a, 0), d = [...Cy(new oe.default(l), new oe.default(u), f), u];
  return a === !1 && (d = d.map((h) => Math.round(h))), n > i ? d.reverse() : d;
}, Dy = (e) => e.rootProps.maxBarSize, uS = (e) => e.rootProps.barGap, Ny = (e) => e.rootProps.barCategoryGap, sS = (e) => e.rootProps.barSize, Ii = (e) => e.rootProps.stackOffset, $y = (e) => e.rootProps.reverseStackOrder, Fs = (e) => e.options.chartName, Ks = (e) => e.rootProps.syncId, Ly = (e) => e.rootProps.syncMethod, Ws = (e) => e.options.eventEmitter, cS = (e) => e.rootProps.baseValue, ge = {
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
}, sr = {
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
  zIndex: ge.axis
}, pt = {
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
  zIndex: ge.axis
}, Zo = (e, t) => {
  if (!(!e || !t))
    return e != null && e.reversed ? [t[1], t[0]] : t;
};
function Mn(e, t, r) {
  if (r !== "auto") return r;
  if (e != null)
    return ft(e, t) ? "category" : "number";
}
function Xd(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Ga(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Xd(Object(r), !0).forEach(function(n) {
      fS(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Xd(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function fS(e, t, r) {
  return (t = dS(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function dS(e) {
  var t = vS(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function vS(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Zd = {
  allowDataOverflow: sr.allowDataOverflow,
  allowDecimals: sr.allowDecimals,
  allowDuplicatedCategory: !1,
  dataKey: void 0,
  domain: void 0,
  id: sr.angleAxisId,
  includeHidden: !1,
  name: void 0,
  reversed: sr.reversed,
  scale: sr.scale,
  tick: sr.tick,
  tickCount: void 0,
  ticks: void 0,
  type: sr.type,
  unit: void 0,
  niceTicks: "auto"
}, Qd = {
  allowDataOverflow: pt.allowDataOverflow,
  allowDecimals: pt.allowDecimals,
  allowDuplicatedCategory: pt.allowDuplicatedCategory,
  dataKey: void 0,
  domain: void 0,
  id: pt.radiusAxisId,
  includeHidden: pt.includeHidden,
  name: void 0,
  reversed: pt.reversed,
  scale: pt.scale,
  tick: pt.tick,
  tickCount: pt.tickCount,
  ticks: void 0,
  type: pt.type,
  unit: void 0,
  niceTicks: "auto"
}, hS = (e, t) => {
  if (t != null)
    return e.polarAxis.angleAxis[t];
}, Tn = I([hS, Ls], (e, t) => {
  var r;
  if (e != null) return e;
  var n = (r = Mn(t, "angleAxis", Zd.type)) !== null && r !== void 0 ? r : "category";
  return Ga(Ga({}, Zd), {}, { type: n });
}), pS = (e, t) => e.polarAxis.radiusAxis[t], Mi = I([pS, Ls], (e, t) => {
  var r;
  if (e != null) return e;
  var n = (r = Mn(t, "radiusAxis", Qd.type)) !== null && r !== void 0 ? r : "category";
  return Ga(Ga({}, Qd), {}, { type: n });
}), Qo = (e) => e.polarOptions, Us = I([
  rr,
  nr,
  Ce
], _y), Ry = I([Qo, Us], (e, t) => {
  if (e != null)
    return Ue(e.innerRadius, t, 0);
}), By = I([Qo, Us], (e, t) => {
  if (e != null)
    return Ue(e.outerRadius, t, t * 0.8);
}), mS = (e) => {
  if (e == null) return [0, 0];
  var { startAngle: t, endAngle: r } = e;
  return [t, r];
}, zy = I([Qo], mS), yS = I([Tn, zy], Zo), Fy = I([
  Us,
  Ry,
  By
], (e, t, r) => {
  if (!(e == null || t == null || r == null))
    return [t, r];
}), gS = I([Mi, Fy], Zo), Dn = I([
  ae,
  Qo,
  Ry,
  By,
  rr,
  nr
], (e, t, r, n, i, a) => {
  if (!(e !== "centric" && e !== "radial" || t == null || r == null || n == null)) {
    var { cx: o, cy: l, startAngle: u, endAngle: s } = t;
    return {
      cx: Ue(o, i, i / 2),
      cy: Ue(l, a, a / 2),
      innerRadius: r,
      outerRadius: n,
      startAngle: u,
      endAngle: s,
      clockWise: !1
    };
  }
}), pe = (e, t) => t, Ti = (e, t, r) => r;
function Jo(e) {
  return e?.id;
}
function Ky(e, t, r) {
  var { chartData: n = [] } = t, { allowDuplicatedCategory: i, dataKey: a } = r, o = /* @__PURE__ */ new Map();
  return e.forEach((l) => {
    var u, s = (u = l.data) !== null && u !== void 0 ? u : n;
    if (!(s == null || s.length === 0)) {
      var c = Jo(l);
      s.forEach((f, d) => {
        var h = a == null || i ? d : String(ue(f, a, null)), p = ue(f, l.dataKey, 0), y;
        o.has(h) ? y = o.get(h) : y = {}, Object.assign(y, { [c]: p }), o.set(h, y);
      });
    }
  }), Array.from(o.values());
}
function el(e) {
  return "stackId" in e && e.stackId != null && e.dataKey != null;
}
var tl = (e, t) => e === t ? !0 : e == null || t == null ? !1 : e[0] === t[0] && e[1] === t[1];
function rl(e, t) {
  return Array.isArray(e) && Array.isArray(t) && e.length === 0 && t.length === 0 ? !0 : e === t;
}
function bS(e, t) {
  if (e.length === t.length) {
    for (var r = 0; r < e.length; r++) if (e[r] !== t[r]) return !1;
    return !0;
  }
  return !1;
}
var $e = (e) => {
  var t = ae(e);
  return t === "horizontal" ? "xAxis" : t === "vertical" ? "yAxis" : t === "centric" ? "angleAxis" : "radiusAxis";
}, Nn = (e) => e.tooltip.settings.axisId;
function nl(e) {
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
var Wy = (e, t) => {
  if (t != null)
    switch (e) {
      case "linear":
        if (!It(t)) {
          for (var r, n, i = 0; i < t.length; i++) {
            var a = t[i];
            ie(a) && ((r === void 0 || a < r) && (r = a), (n === void 0 || a > n) && (n = a));
          }
          return r !== void 0 && n !== void 0 ? [r, n] : void 0;
        }
        return t;
      default:
        return t;
    }
};
function hr(e, t) {
  return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function wS(e, t) {
  return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function qs(e) {
  let t, r, n;
  e.length !== 2 ? (t = hr, r = (l, u) => hr(e(l), u), n = (l, u) => e(l) - u) : (t = e === hr || e === wS ? e : xS, r = e, n = e);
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
function xS() {
  return 0;
}
function Uy(e) {
  return e === null ? NaN : +e;
}
function* _S(e, t) {
  if (t === void 0)
    for (let r of e) r != null && (r = +r) >= r && (yield r);
  else {
    let r = -1;
    for (let n of e) (n = t(n, ++r, e)) != null && (n = +n) >= n && (yield n);
  }
}
var qy = qs(hr), Di = qy.right, L4 = qy.left, R4 = qs(Uy).center, Jd = class extends Map {
  constructor(e, t = AS) {
    if (super(), Object.defineProperties(this, {
      _intern: { value: /* @__PURE__ */ new Map() },
      _key: { value: t }
    }), e != null) for (const [r, n] of e) this.set(r, n);
  }
  get(e) {
    return super.get(ev(this, e));
  }
  has(e) {
    return super.has(ev(this, e));
  }
  set(e, t) {
    return super.set(PS(this, e), t);
  }
  delete(e) {
    return super.delete(OS(this, e));
  }
};
function ev({ _intern: e, _key: t }, r) {
  const n = t(r);
  return e.has(n) ? e.get(n) : r;
}
function PS({ _intern: e, _key: t }, r) {
  const n = t(r);
  return e.has(n) ? e.get(n) : (e.set(n, r), r);
}
function OS({ _intern: e, _key: t }, r) {
  const n = t(r);
  return e.has(n) && (r = e.get(n), e.delete(n)), r;
}
function AS(e) {
  return e !== null && typeof e == "object" ? e.valueOf() : e;
}
function SS(e = hr) {
  if (e === hr) return Hy;
  if (typeof e != "function") throw new TypeError("compare is not a function");
  return (t, r) => {
    const n = e(t, r);
    return n || n === 0 ? n : (e(r, r) === 0) - (e(t, t) === 0);
  };
}
function Hy(e, t) {
  return (e == null || !(e >= e)) - (t == null || !(t >= t)) || (e < t ? -1 : e > t ? 1 : 0);
}
var ES = Math.sqrt(50), kS = Math.sqrt(10), jS = Math.sqrt(2);
function Xa(e, t, r) {
  const n = (t - e) / Math.max(0, r), i = Math.floor(Math.log10(n)), a = n / Math.pow(10, i), o = a >= ES ? 10 : a >= kS ? 5 : a >= jS ? 2 : 1;
  let l, u, s;
  return i < 0 ? (s = Math.pow(10, -i) / o, l = Math.round(e * s), u = Math.round(t * s), l / s < e && ++l, u / s > t && --u, s = -s) : (s = Math.pow(10, i) * o, l = Math.round(e / s), u = Math.round(t / s), l * s < e && ++l, u * s > t && --u), u < l && 0.5 <= r && r < 2 ? Xa(e, t, r * 2) : [
    l,
    u,
    s
  ];
}
function $u(e, t, r) {
  if (t = +t, e = +e, r = +r, !(r > 0)) return [];
  if (e === t) return [e];
  const n = t < e, [i, a, o] = n ? Xa(t, e, r) : Xa(e, t, r);
  if (!(a >= i)) return [];
  const l = a - i + 1, u = new Array(l);
  if (n) if (o < 0) for (let s = 0; s < l; ++s) u[s] = (a - s) / -o;
  else for (let s = 0; s < l; ++s) u[s] = (a - s) * o;
  else if (o < 0) for (let s = 0; s < l; ++s) u[s] = (i + s) / -o;
  else for (let s = 0; s < l; ++s) u[s] = (i + s) * o;
  return u;
}
function Lu(e, t, r) {
  return t = +t, e = +e, r = +r, Xa(e, t, r)[2];
}
function Ru(e, t, r) {
  t = +t, e = +e, r = +r;
  const n = t < e, i = n ? Lu(t, e, r) : Lu(e, t, r);
  return (n ? -1 : 1) * (i < 0 ? 1 / -i : i);
}
function tv(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r < n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r < i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function rv(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r > n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r > i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function Vy(e, t, r = 0, n = 1 / 0, i) {
  if (t = Math.floor(t), r = Math.floor(Math.max(0, r)), n = Math.floor(Math.min(e.length - 1, n)), !(r <= t && t <= n)) return e;
  for (i = i === void 0 ? Hy : SS(i); n > r; ) {
    if (n - r > 600) {
      const u = n - r + 1, s = t - r + 1, c = Math.log(u), f = 0.5 * Math.exp(2 * c / 3), d = 0.5 * Math.sqrt(c * f * (u - f) / u) * (s - u / 2 < 0 ? -1 : 1), h = Math.max(r, Math.floor(t - s * f / u + d)), p = Math.min(n, Math.floor(t + (u - s) * f / u + d));
      Vy(e, t, h, p, i);
    }
    const a = e[t];
    let o = r, l = n;
    for (Vn(e, r, t), i(e[n], a) > 0 && Vn(e, r, n); o < l; ) {
      for (Vn(e, o, l), ++o, --l; i(e[o], a) < 0; ) ++o;
      for (; i(e[l], a) > 0; ) --l;
    }
    i(e[r], a) === 0 ? Vn(e, r, l) : (++l, Vn(e, l, n)), l <= t && (r = l + 1), t <= l && (n = l - 1);
  }
  return e;
}
function Vn(e, t, r) {
  const n = e[t];
  e[t] = e[r], e[r] = n;
}
function CS(e, t, r) {
  if (e = Float64Array.from(_S(e, r)), !(!(n = e.length) || isNaN(t = +t))) {
    if (t <= 0 || n < 2) return rv(e);
    if (t >= 1) return tv(e);
    var n, i = (n - 1) * t, a = Math.floor(i), o = tv(Vy(e, a).subarray(0, a + 1));
    return o + (rv(e.subarray(a + 1)) - o) * (i - a);
  }
}
function IS(e, t, r = Uy) {
  if (!(!(n = e.length) || isNaN(t = +t))) {
    if (t <= 0 || n < 2) return +r(e[0], 0, e);
    if (t >= 1) return +r(e[n - 1], n - 1, e);
    var n, i = (n - 1) * t, a = Math.floor(i), o = +r(e[a], a, e);
    return o + (+r(e[a + 1], a + 1, e) - o) * (i - a);
  }
}
function MS(e, t, r) {
  e = +e, t = +t, r = (i = arguments.length) < 2 ? (t = e, e = 0, 1) : i < 3 ? 1 : +r;
  for (var n = -1, i = Math.max(0, Math.ceil((t - e) / r)) | 0, a = new Array(i); ++n < i; ) a[n] = e + n * r;
  return a;
}
function dt(e, t) {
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
function ir(e, t) {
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
var Bu = /* @__PURE__ */ Symbol("implicit");
function Hs() {
  var e = new Jd(), t = [], r = [], n = Bu;
  function i(a) {
    let o = e.get(a);
    if (o === void 0) {
      if (n !== Bu) return n;
      e.set(a, o = t.push(a) - 1);
    }
    return r[o % r.length];
  }
  return i.domain = function(a) {
    if (!arguments.length) return t.slice();
    t = [], e = new Jd();
    for (const o of a)
      e.has(o) || e.set(o, t.push(o) - 1);
    return i;
  }, i.range = function(a) {
    return arguments.length ? (r = Array.from(a), i) : r.slice();
  }, i.unknown = function(a) {
    return arguments.length ? (n = a, i) : n;
  }, i.copy = function() {
    return Hs(t, r).unknown(n);
  }, dt.apply(i, arguments), i;
}
function Vs() {
  var e = Hs().unknown(void 0), t = e.domain, r = e.range, n = 0, i = 1, a, o, l = !1, u = 0, s = 0, c = 0.5;
  delete e.unknown;
  function f() {
    var d = t().length, h = i < n, p = h ? i : n, y = h ? n : i;
    a = (y - p) / Math.max(1, d - u + s * 2), l && (a = Math.floor(a)), p += (y - p - a * (d - u)) * c, o = a * (1 - u), l && (p = Math.round(p), o = Math.round(o));
    var g = MS(d).map(function(m) {
      return p + a * m;
    });
    return r(h ? g.reverse() : g);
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
    return Vs(t(), [n, i]).round(l).paddingInner(u).paddingOuter(s).align(c);
  }, dt.apply(f(), arguments);
}
function Yy(e) {
  var t = e.copy;
  return e.padding = e.paddingOuter, delete e.paddingInner, delete e.paddingOuter, e.copy = function() {
    return Yy(t());
  }, e;
}
function TS() {
  return Yy(Vs.apply(null, arguments).paddingInner(1));
}
function Ni(e, t, r) {
  e.prototype = t.prototype = r, r.constructor = e;
}
function il(e, t) {
  var r = Object.create(e.prototype);
  for (var n in t) r[n] = t[n];
  return r;
}
function Zr() {
}
var mi = 0.7, Za = 1 / mi, gn = "\\s*([+-]?\\d+)\\s*", yi = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", Mt = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", DS = /^#([0-9a-f]{3,8})$/, NS = new RegExp(`^rgb\\(${gn},${gn},${gn}\\)$`), $S = new RegExp(`^rgb\\(${Mt},${Mt},${Mt}\\)$`), LS = new RegExp(`^rgba\\(${gn},${gn},${gn},${yi}\\)$`), RS = new RegExp(`^rgba\\(${Mt},${Mt},${Mt},${yi}\\)$`), BS = new RegExp(`^hsl\\(${yi},${Mt},${Mt}\\)$`), zS = new RegExp(`^hsla\\(${yi},${Mt},${Mt},${yi}\\)$`), nv = {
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
Ni(Zr, gi, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: iv,
  formatHex: iv,
  formatHex8: FS,
  formatHsl: KS,
  formatRgb: av,
  toString: av
});
function iv() {
  return this.rgb().formatHex();
}
function FS() {
  return this.rgb().formatHex8();
}
function KS() {
  return Xy(this).formatHsl();
}
function av() {
  return this.rgb().formatRgb();
}
function gi(e) {
  var t, r;
  return e = (e + "").trim().toLowerCase(), (t = DS.exec(e)) ? (r = t[1].length, t = parseInt(t[1], 16), r === 6 ? ov(t) : r === 3 ? new We(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : r === 8 ? ua(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : r === 4 ? ua(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = NS.exec(e)) ? new We(t[1], t[2], t[3], 1) : (t = $S.exec(e)) ? new We(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = LS.exec(e)) ? ua(t[1], t[2], t[3], t[4]) : (t = RS.exec(e)) ? ua(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = BS.exec(e)) ? sv(t[1], t[2] / 100, t[3] / 100, 1) : (t = zS.exec(e)) ? sv(t[1], t[2] / 100, t[3] / 100, t[4]) : nv.hasOwnProperty(e) ? ov(nv[e]) : e === "transparent" ? new We(NaN, NaN, NaN, 0) : null;
}
function ov(e) {
  return new We(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function ua(e, t, r, n) {
  return n <= 0 && (e = t = r = NaN), new We(e, t, r, n);
}
function Gy(e) {
  return e instanceof Zr || (e = gi(e)), e ? (e = e.rgb(), new We(e.r, e.g, e.b, e.opacity)) : new We();
}
function Qa(e, t, r, n) {
  return arguments.length === 1 ? Gy(e) : new We(e, t, r, n ?? 1);
}
function We(e, t, r, n) {
  this.r = +e, this.g = +t, this.b = +r, this.opacity = +n;
}
Ni(We, Qa, il(Zr, {
  brighter(e) {
    return e = e == null ? Za : Math.pow(Za, e), new We(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? mi : Math.pow(mi, e), new We(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new We($r(this.r), $r(this.g), $r(this.b), Ja(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: lv,
  formatHex: lv,
  formatHex8: WS,
  formatRgb: uv,
  toString: uv
}));
function lv() {
  return `#${Mr(this.r)}${Mr(this.g)}${Mr(this.b)}`;
}
function WS() {
  return `#${Mr(this.r)}${Mr(this.g)}${Mr(this.b)}${Mr((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function uv() {
  const e = Ja(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${$r(this.r)}, ${$r(this.g)}, ${$r(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Ja(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function $r(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Mr(e) {
  return e = $r(e), (e < 16 ? "0" : "") + e.toString(16);
}
function sv(e, t, r, n) {
  return n <= 0 ? e = t = r = NaN : r <= 0 || r >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new bt(e, t, r, n);
}
function Xy(e) {
  if (e instanceof bt) return new bt(e.h, e.s, e.l, e.opacity);
  if (e instanceof Zr || (e = gi(e)), !e) return new bt();
  if (e instanceof bt) return e;
  e = e.rgb();
  var t = e.r / 255, r = e.g / 255, n = e.b / 255, i = Math.min(t, r, n), a = Math.max(t, r, n), o = NaN, l = a - i, u = (a + i) / 2;
  return l ? (t === a ? o = (r - n) / l + (r < n) * 6 : r === a ? o = (n - t) / l + 2 : o = (t - r) / l + 4, l /= u < 0.5 ? a + i : 2 - a - i, o *= 60) : l = u > 0 && u < 1 ? 0 : o, new bt(o, l, u, e.opacity);
}
function US(e, t, r, n) {
  return arguments.length === 1 ? Xy(e) : new bt(e, t, r, n ?? 1);
}
function bt(e, t, r, n) {
  this.h = +e, this.s = +t, this.l = +r, this.opacity = +n;
}
Ni(bt, US, il(Zr, {
  brighter(e) {
    return e = e == null ? Za : Math.pow(Za, e), new bt(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? mi : Math.pow(mi, e), new bt(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, r = this.l, n = r + (r < 0.5 ? r : 1 - r) * t, i = 2 * r - n;
    return new We(Ll(e >= 240 ? e - 240 : e + 120, i, n), Ll(e, i, n), Ll(e < 120 ? e + 240 : e - 120, i, n), this.opacity);
  },
  clamp() {
    return new bt(cv(this.h), sa(this.s), sa(this.l), Ja(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = Ja(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${cv(this.h)}, ${sa(this.s) * 100}%, ${sa(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function cv(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function sa(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function Ll(e, t, r) {
  return (e < 60 ? t + (r - t) * e / 60 : e < 180 ? r : e < 240 ? t + (r - t) * (240 - e) / 60 : t) * 255;
}
var qS = Math.PI / 180, HS = 180 / Math.PI, eo = 18, Zy = 0.96422, Qy = 1, Jy = 0.82521, eg = 4 / 29, bn = 6 / 29, tg = 3 * bn * bn, VS = bn * bn * bn;
function rg(e) {
  if (e instanceof Tt) return new Tt(e.l, e.a, e.b, e.opacity);
  if (e instanceof Vt) return ng(e);
  e instanceof We || (e = Gy(e));
  var t = Fl(e.r), r = Fl(e.g), n = Fl(e.b), i = Rl((0.2225045 * t + 0.7168786 * r + 0.0606169 * n) / Qy), a, o;
  return t === r && r === n ? a = o = i : (a = Rl((0.4360747 * t + 0.3850649 * r + 0.1430804 * n) / Zy), o = Rl((0.0139322 * t + 0.0971045 * r + 0.7141733 * n) / Jy)), new Tt(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity);
}
function YS(e, t, r, n) {
  return arguments.length === 1 ? rg(e) : new Tt(e, t, r, n ?? 1);
}
function Tt(e, t, r, n) {
  this.l = +e, this.a = +t, this.b = +r, this.opacity = +n;
}
Ni(Tt, YS, il(Zr, {
  brighter(e) {
    return new Tt(this.l + eo * (e ?? 1), this.a, this.b, this.opacity);
  },
  darker(e) {
    return new Tt(this.l - eo * (e ?? 1), this.a, this.b, this.opacity);
  },
  rgb() {
    var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, r = isNaN(this.b) ? e : e - this.b / 200;
    return t = Zy * Bl(t), e = Qy * Bl(e), r = Jy * Bl(r), new We(zl(3.1338561 * t - 1.6168667 * e - 0.4906146 * r), zl(-0.9787684 * t + 1.9161415 * e + 0.033454 * r), zl(0.0719453 * t - 0.2289914 * e + 1.4052427 * r), this.opacity);
  }
}));
function Rl(e) {
  return e > VS ? Math.pow(e, 1 / 3) : e / tg + eg;
}
function Bl(e) {
  return e > bn ? e * e * e : tg * (e - eg);
}
function zl(e) {
  return 255 * (e <= 31308e-7 ? 12.92 * e : 1.055 * Math.pow(e, 1 / 2.4) - 0.055);
}
function Fl(e) {
  return (e /= 255) <= 0.04045 ? e / 12.92 : Math.pow((e + 0.055) / 1.055, 2.4);
}
function GS(e) {
  if (e instanceof Vt) return new Vt(e.h, e.c, e.l, e.opacity);
  if (e instanceof Tt || (e = rg(e)), e.a === 0 && e.b === 0) return new Vt(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
  var t = Math.atan2(e.b, e.a) * HS;
  return new Vt(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function zu(e, t, r, n) {
  return arguments.length === 1 ? GS(e) : new Vt(e, t, r, n ?? 1);
}
function Vt(e, t, r, n) {
  this.h = +e, this.c = +t, this.l = +r, this.opacity = +n;
}
function ng(e) {
  if (isNaN(e.h)) return new Tt(e.l, 0, 0, e.opacity);
  var t = e.h * qS;
  return new Tt(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
Ni(Vt, zu, il(Zr, {
  brighter(e) {
    return new Vt(this.h, this.c, this.l + eo * (e ?? 1), this.opacity);
  },
  darker(e) {
    return new Vt(this.h, this.c, this.l - eo * (e ?? 1), this.opacity);
  },
  rgb() {
    return ng(this).rgb();
  }
}));
function ig(e, t, r, n, i) {
  var a = e * e, o = a * e;
  return ((1 - 3 * e + 3 * a - o) * t + (4 - 6 * a + 3 * o) * r + (1 + 3 * e + 3 * a - 3 * o) * n + o * i) / 6;
}
function XS(e) {
  var t = e.length - 1;
  return function(r) {
    var n = r <= 0 ? r = 0 : r >= 1 ? (r = 1, t - 1) : Math.floor(r * t), i = e[n], a = e[n + 1], o = n > 0 ? e[n - 1] : 2 * i - a, l = n < t - 1 ? e[n + 2] : 2 * a - i;
    return ig((r - n / t) * t, o, i, a, l);
  };
}
function ZS(e) {
  var t = e.length;
  return function(r) {
    var n = Math.floor(((r %= 1) < 0 ? ++r : r) * t), i = e[(n + t - 1) % t], a = e[n % t], o = e[(n + 1) % t], l = e[(n + 2) % t];
    return ig((r - n / t) * t, i, a, o, l);
  };
}
var al = (e) => () => e;
function ag(e, t) {
  return function(r) {
    return e + r * t;
  };
}
function QS(e, t, r) {
  return e = Math.pow(e, r), t = Math.pow(t, r) - e, r = 1 / r, function(n) {
    return Math.pow(e + n * t, r);
  };
}
function JS(e, t) {
  var r = t - e;
  return r ? ag(e, r > 180 || r < -180 ? r - 360 * Math.round(r / 360) : r) : al(isNaN(e) ? t : e);
}
function eE(e) {
  return (e = +e) == 1 ? wn : function(t, r) {
    return r - t ? QS(t, r, e) : al(isNaN(t) ? r : t);
  };
}
function wn(e, t) {
  var r = t - e;
  return r ? ag(e, r) : al(isNaN(e) ? t : e);
}
var fv = (function e(t) {
  var r = eE(t);
  function n(i, a) {
    var o = r((i = Qa(i)).r, (a = Qa(a)).r), l = r(i.g, a.g), u = r(i.b, a.b), s = wn(i.opacity, a.opacity);
    return function(c) {
      return i.r = o(c), i.g = l(c), i.b = u(c), i.opacity = s(c), i + "";
    };
  }
  return n.gamma = e, n;
})(1);
function og(e) {
  return function(t) {
    var r = t.length, n = new Array(r), i = new Array(r), a = new Array(r), o, l;
    for (o = 0; o < r; ++o)
      l = Qa(t[o]), n[o] = l.r || 0, i[o] = l.g || 0, a[o] = l.b || 0;
    return n = e(n), i = e(i), a = e(a), l.opacity = 1, function(u) {
      return l.r = n(u), l.g = i(u), l.b = a(u), l + "";
    };
  };
}
var B4 = og(XS), z4 = og(ZS);
function tE(e, t) {
  t || (t = []);
  var r = e ? Math.min(t.length, e.length) : 0, n = t.slice(), i;
  return function(a) {
    for (i = 0; i < r; ++i) n[i] = e[i] * (1 - a) + t[i] * a;
    return n;
  };
}
function rE(e) {
  return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function nE(e, t) {
  var r = t ? t.length : 0, n = e ? Math.min(r, e.length) : 0, i = new Array(n), a = new Array(r), o;
  for (o = 0; o < n; ++o) i[o] = $n(e[o], t[o]);
  for (; o < r; ++o) a[o] = t[o];
  return function(l) {
    for (o = 0; o < n; ++o) a[o] = i[o](l);
    return a;
  };
}
function iE(e, t) {
  var r = /* @__PURE__ */ new Date();
  return e = +e, t = +t, function(n) {
    return r.setTime(e * (1 - n) + t * n), r;
  };
}
function to(e, t) {
  return e = +e, t = +t, function(r) {
    return e * (1 - r) + t * r;
  };
}
function aE(e, t) {
  var r = {}, n = {}, i;
  (e === null || typeof e != "object") && (e = {}), (t === null || typeof t != "object") && (t = {});
  for (i in t) i in e ? r[i] = $n(e[i], t[i]) : n[i] = t[i];
  return function(a) {
    for (i in r) n[i] = r[i](a);
    return n;
  };
}
var Fu = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, Kl = new RegExp(Fu.source, "g");
function oE(e) {
  return function() {
    return e;
  };
}
function lE(e) {
  return function(t) {
    return e(t) + "";
  };
}
function uE(e, t) {
  var r = Fu.lastIndex = Kl.lastIndex = 0, n, i, a, o = -1, l = [], u = [];
  for (e = e + "", t = t + ""; (n = Fu.exec(e)) && (i = Kl.exec(t)); )
    (a = i.index) > r && (a = t.slice(r, a), l[o] ? l[o] += a : l[++o] = a), (n = n[0]) === (i = i[0]) ? l[o] ? l[o] += i : l[++o] = i : (l[++o] = null, u.push({
      i: o,
      x: to(n, i)
    })), r = Kl.lastIndex;
  return r < t.length && (a = t.slice(r), l[o] ? l[o] += a : l[++o] = a), l.length < 2 ? u[0] ? lE(u[0].x) : oE(t) : (t = u.length, function(s) {
    for (var c = 0, f; c < t; ++c) l[(f = u[c]).i] = f.x(s);
    return l.join("");
  });
}
function $n(e, t) {
  var r = typeof t, n;
  return t == null || r === "boolean" ? al(t) : (r === "number" ? to : r === "string" ? (n = gi(t)) ? (t = n, fv) : uE : t instanceof gi ? fv : t instanceof Date ? iE : rE(t) ? tE : Array.isArray(t) ? nE : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? aE : to)(e, t);
}
function Ys(e, t) {
  return e = +e, t = +t, function(r) {
    return Math.round(e * (1 - r) + t * r);
  };
}
function lg(e) {
  return function(t, r) {
    var n = e((t = zu(t)).h, (r = zu(r)).h), i = wn(t.c, r.c), a = wn(t.l, r.l), o = wn(t.opacity, r.opacity);
    return function(l) {
      return t.h = n(l), t.c = i(l), t.l = a(l), t.opacity = o(l), t + "";
    };
  };
}
var F4 = lg(JS), K4 = lg(wn);
function sE(e, t) {
  t === void 0 && (t = e, e = $n);
  for (var r = 0, n = t.length - 1, i = t[0], a = new Array(n < 0 ? 0 : n); r < n; ) a[r] = e(i, i = t[++r]);
  return function(o) {
    var l = Math.max(0, Math.min(n - 1, Math.floor(o *= n)));
    return a[l](o - l);
  };
}
function cE(e) {
  return function() {
    return e;
  };
}
function ro(e) {
  return +e;
}
var dv = [0, 1];
function Ve(e) {
  return e;
}
function Ku(e, t) {
  return (t -= e = +e) ? function(r) {
    return (r - e) / t;
  } : cE(isNaN(t) ? NaN : 0.5);
}
function fE(e, t) {
  var r;
  return e > t && (r = e, e = t, t = r), function(n) {
    return Math.max(e, Math.min(t, n));
  };
}
function dE(e, t, r) {
  var n = e[0], i = e[1], a = t[0], o = t[1];
  return i < n ? (n = Ku(i, n), a = r(o, a)) : (n = Ku(n, i), a = r(a, o)), function(l) {
    return a(n(l));
  };
}
function vE(e, t, r) {
  var n = Math.min(e.length, t.length) - 1, i = new Array(n), a = new Array(n), o = -1;
  for (e[n] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++o < n; )
    i[o] = Ku(e[o], e[o + 1]), a[o] = r(t[o], t[o + 1]);
  return function(l) {
    var u = Di(e, l, 1, n) - 1;
    return a[u](i[u](l));
  };
}
function $i(e, t) {
  return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
}
function ol() {
  var e = dv, t = dv, r = $n, n, i, a, o = Ve, l, u, s;
  function c() {
    var d = Math.min(e.length, t.length);
    return o !== Ve && (o = fE(e[0], e[d - 1])), l = d > 2 ? vE : dE, u = s = null, f;
  }
  function f(d) {
    return d == null || isNaN(d = +d) ? a : (u || (u = l(e.map(n), t, r)))(n(o(d)));
  }
  return f.invert = function(d) {
    return o(i((s || (s = l(t, e.map(n), to)))(d)));
  }, f.domain = function(d) {
    return arguments.length ? (e = Array.from(d, ro), c()) : e.slice();
  }, f.range = function(d) {
    return arguments.length ? (t = Array.from(d), c()) : t.slice();
  }, f.rangeRound = function(d) {
    return t = Array.from(d), r = Ys, c();
  }, f.clamp = function(d) {
    return arguments.length ? (o = d ? !0 : Ve, c()) : o !== Ve;
  }, f.interpolate = function(d) {
    return arguments.length ? (r = d, c()) : r;
  }, f.unknown = function(d) {
    return arguments.length ? (a = d, f) : a;
  }, function(d, h) {
    return n = d, i = h, c();
  };
}
function Gs() {
  return ol()(Ve, Ve);
}
function hE(e) {
  return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
}
function no(e, t) {
  if ((r = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e")) < 0) return null;
  var r, n = e.slice(0, r);
  return [n.length > 1 ? n[0] + n.slice(2) : n, +e.slice(r + 1)];
}
function An(e) {
  return e = no(Math.abs(e)), e ? e[1] : NaN;
}
function pE(e, t) {
  return function(r, n) {
    for (var i = r.length, a = [], o = 0, l = e[0], u = 0; i > 0 && l > 0 && (u + l + 1 > n && (l = Math.max(1, n - u)), a.push(r.substring(i -= l, i + l)), !((u += l + 1) > n)); )
      l = e[o = (o + 1) % e.length];
    return a.reverse().join(t);
  };
}
function mE(e) {
  return function(t) {
    return t.replace(/[0-9]/g, function(r) {
      return e[+r];
    });
  };
}
var yE = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function bi(e) {
  if (!(t = yE.exec(e))) throw new Error("invalid format: " + e);
  var t;
  return new Xs({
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
bi.prototype = Xs.prototype;
function Xs(e) {
  this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
Xs.prototype.toString = function() {
  return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
};
function gE(e) {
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
var ug;
function bE(e, t) {
  var r = no(e, t);
  if (!r) return e + "";
  var n = r[0], i = r[1], a = i - (ug = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1, o = n.length;
  return a === o ? n : a > o ? n + new Array(a - o + 1).join("0") : a > 0 ? n.slice(0, a) + "." + n.slice(a) : "0." + new Array(1 - a).join("0") + no(e, Math.max(0, t + a - 1))[0];
}
function vv(e, t) {
  var r = no(e, t);
  if (!r) return e + "";
  var n = r[0], i = r[1];
  return i < 0 ? "0." + new Array(-i).join("0") + n : n.length > i + 1 ? n.slice(0, i + 1) + "." + n.slice(i + 1) : n + new Array(i - n.length + 2).join("0");
}
var hv = {
  "%": (e, t) => (e * 100).toFixed(t),
  b: (e) => Math.round(e).toString(2),
  c: (e) => e + "",
  d: hE,
  e: (e, t) => e.toExponential(t),
  f: (e, t) => e.toFixed(t),
  g: (e, t) => e.toPrecision(t),
  o: (e) => Math.round(e).toString(8),
  p: (e, t) => vv(e * 100, t),
  r: vv,
  s: bE,
  X: (e) => Math.round(e).toString(16).toUpperCase(),
  x: (e) => Math.round(e).toString(16)
};
function pv(e) {
  return e;
}
var mv = Array.prototype.map, yv = [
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
function wE(e) {
  var t = e.grouping === void 0 || e.thousands === void 0 ? pv : pE(mv.call(e.grouping, Number), e.thousands + ""), r = e.currency === void 0 ? "" : e.currency[0] + "", n = e.currency === void 0 ? "" : e.currency[1] + "", i = e.decimal === void 0 ? "." : e.decimal + "", a = e.numerals === void 0 ? pv : mE(mv.call(e.numerals, String)), o = e.percent === void 0 ? "%" : e.percent + "", l = e.minus === void 0 ? "−" : e.minus + "", u = e.nan === void 0 ? "NaN" : e.nan + "";
  function s(f) {
    f = bi(f);
    var d = f.fill, h = f.align, p = f.sign, y = f.symbol, g = f.zero, m = f.width, x = f.comma, _ = f.precision, P = f.trim, A = f.type;
    A === "n" ? (x = !0, A = "g") : hv[A] || (_ === void 0 && (_ = 12), P = !0, A = "g"), (g || d === "0" && h === "=") && (g = !0, d = "0", h = "=");
    var O = y === "$" ? r : y === "#" && /[boxX]/.test(A) ? "0" + A.toLowerCase() : "", j = y === "$" ? n : /[%p]/.test(A) ? o : "", M = hv[A], T = /[defgprs%]/.test(A);
    _ = _ === void 0 ? 6 : /[gprs]/.test(A) ? Math.max(1, Math.min(21, _)) : Math.max(0, Math.min(20, _));
    function F(D) {
      var L = O, $ = j, W, N, U;
      if (A === "c")
        $ = M(D) + $, D = "";
      else {
        D = +D;
        var K = D < 0 || 1 / D < 0;
        if (D = isNaN(D) ? u : M(Math.abs(D), _), P && (D = gE(D)), K && +D == 0 && p !== "+" && (K = !1), L = (K ? p === "(" ? p : l : p === "-" || p === "(" ? "" : p) + L, $ = (A === "s" ? yv[8 + ug / 3] : "") + $ + (K && p === "(" ? ")" : ""), T) {
          for (W = -1, N = D.length; ++W < N; ) if (U = D.charCodeAt(W), 48 > U || U > 57) {
            $ = (U === 46 ? i + D.slice(W + 1) : D.slice(W)) + $, D = D.slice(0, W);
            break;
          }
        }
      }
      x && !g && (D = t(D, 1 / 0));
      var b = L.length + D.length + $.length, w = b < m ? new Array(m - b + 1).join(d) : "";
      switch (x && g && (D = t(w + D, w.length ? m - $.length : 1 / 0), w = ""), h) {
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
    var h = s((f = bi(f), f.type = "f", f)), p = Math.max(-8, Math.min(8, Math.floor(An(d) / 3))) * 3, y = Math.pow(10, -p), g = yv[8 + p / 3];
    return function(m) {
      return h(y * m) + g;
    };
  }
  return {
    format: s,
    formatPrefix: c
  };
}
var ca, Zs, sg;
xE({
  thousands: ",",
  grouping: [3],
  currency: ["$", ""]
});
function xE(e) {
  return ca = wE(e), Zs = ca.format, sg = ca.formatPrefix, ca;
}
function _E(e) {
  return Math.max(0, -An(Math.abs(e)));
}
function PE(e, t) {
  return Math.max(0, Math.max(-8, Math.min(8, Math.floor(An(t) / 3))) * 3 - An(Math.abs(e)));
}
function OE(e, t) {
  return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, An(t) - An(e)) + 1;
}
function cg(e, t, r, n) {
  var i = Ru(e, t, r), a;
  switch (n = bi(n ?? ",f"), n.type) {
    case "s":
      var o = Math.max(Math.abs(e), Math.abs(t));
      return n.precision == null && !isNaN(a = PE(i, o)) && (n.precision = a), sg(n, o);
    case "":
    case "e":
    case "g":
    case "p":
    case "r":
      n.precision == null && !isNaN(a = OE(i, Math.max(Math.abs(e), Math.abs(t)))) && (n.precision = a - (n.type === "e"));
      break;
    case "f":
    case "%":
      n.precision == null && !isNaN(a = _E(i)) && (n.precision = a - (n.type === "%") * 2);
      break;
  }
  return Zs(n);
}
function _r(e) {
  var t = e.domain;
  return e.ticks = function(r) {
    var n = t();
    return $u(n[0], n[n.length - 1], r ?? 10);
  }, e.tickFormat = function(r, n) {
    var i = t();
    return cg(i[0], i[i.length - 1], r ?? 10, n);
  }, e.nice = function(r) {
    r == null && (r = 10);
    var n = t(), i = 0, a = n.length - 1, o = n[i], l = n[a], u, s, c = 10;
    for (l < o && (s = o, o = l, l = s, s = i, i = a, a = s); c-- > 0; ) {
      if (s = Lu(o, l, r), s === u)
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
function fg() {
  var e = Gs();
  return e.copy = function() {
    return $i(e, fg());
  }, dt.apply(e, arguments), _r(e);
}
function dg(e) {
  var t;
  function r(n) {
    return n == null || isNaN(n = +n) ? t : n;
  }
  return r.invert = r, r.domain = r.range = function(n) {
    return arguments.length ? (e = Array.from(n, ro), r) : e.slice();
  }, r.unknown = function(n) {
    return arguments.length ? (t = n, r) : t;
  }, r.copy = function() {
    return dg(e).unknown(t);
  }, e = arguments.length ? Array.from(e, ro) : [0, 1], _r(r);
}
function vg(e, t) {
  e = e.slice();
  var r = 0, n = e.length - 1, i = e[r], a = e[n], o;
  return a < i && (o = r, r = n, n = o, o = i, i = a, a = o), e[r] = t.floor(i), e[n] = t.ceil(a), e;
}
function gv(e) {
  return Math.log(e);
}
function bv(e) {
  return Math.exp(e);
}
function AE(e) {
  return -Math.log(-e);
}
function SE(e) {
  return -Math.exp(-e);
}
function EE(e) {
  return isFinite(e) ? +("1e" + e) : e < 0 ? 0 : e;
}
function kE(e) {
  return e === 10 ? EE : e === Math.E ? Math.exp : (t) => Math.pow(e, t);
}
function jE(e) {
  return e === Math.E ? Math.log : e === 10 && Math.log10 || e === 2 && Math.log2 || (e = Math.log(e), (t) => Math.log(t) / e);
}
function wv(e) {
  return (t, r) => -e(-t, r);
}
function Qs(e) {
  const t = e(gv, bv), r = t.domain;
  let n = 10, i, a;
  function o() {
    return i = jE(n), a = kE(n), r()[0] < 0 ? (i = wv(i), a = wv(a), e(AE, SE)) : e(gv, bv), t;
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
    let d = i(s), h = i(c), p, y;
    const g = l == null ? 10 : +l;
    let m = [];
    if (!(n % 1) && h - d < g) {
      if (d = Math.floor(d), h = Math.ceil(h), s > 0) {
        for (; d <= h; ++d) for (p = 1; p < n; ++p)
          if (y = d < 0 ? p / a(-d) : p * a(d), !(y < s)) {
            if (y > c) break;
            m.push(y);
          }
      } else for (; d <= h; ++d) for (p = n - 1; p >= 1; --p)
        if (y = d > 0 ? p / a(-d) : p * a(d), !(y < s)) {
          if (y > c) break;
          m.push(y);
        }
      m.length * 2 < g && (m = $u(s, c, g));
    } else m = $u(d, h, Math.min(h - d, g)).map(a);
    return f ? m.reverse() : m;
  }, t.tickFormat = (l, u) => {
    if (l == null && (l = 10), u == null && (u = n === 10 ? "s" : ","), typeof u != "function" && (!(n % 1) && (u = bi(u)).precision == null && (u.trim = !0), u = Zs(u)), l === 1 / 0) return u;
    const s = Math.max(1, n * l / t.ticks().length);
    return (c) => {
      let f = c / a(Math.round(i(c)));
      return f * n < n - 0.5 && (f *= n), f <= s ? u(c) : "";
    };
  }, t.nice = () => r(vg(r(), {
    floor: (l) => a(Math.floor(i(l))),
    ceil: (l) => a(Math.ceil(i(l)))
  })), t;
}
function hg() {
  const e = Qs(ol()).domain([1, 10]);
  return e.copy = () => $i(e, hg()).base(e.base()), dt.apply(e, arguments), e;
}
function xv(e) {
  return function(t) {
    return Math.sign(t) * Math.log1p(Math.abs(t / e));
  };
}
function _v(e) {
  return function(t) {
    return Math.sign(t) * Math.expm1(Math.abs(t)) * e;
  };
}
function Js(e) {
  var t = 1, r = e(xv(t), _v(t));
  return r.constant = function(n) {
    return arguments.length ? e(xv(t = +n), _v(t)) : t;
  }, _r(r);
}
function pg() {
  var e = Js(ol());
  return e.copy = function() {
    return $i(e, pg()).constant(e.constant());
  }, dt.apply(e, arguments);
}
function Pv(e) {
  return function(t) {
    return t < 0 ? -Math.pow(-t, e) : Math.pow(t, e);
  };
}
function CE(e) {
  return e < 0 ? -Math.sqrt(-e) : Math.sqrt(e);
}
function IE(e) {
  return e < 0 ? -e * e : e * e;
}
function ec(e) {
  var t = e(Ve, Ve), r = 1;
  function n() {
    return r === 1 ? e(Ve, Ve) : r === 0.5 ? e(CE, IE) : e(Pv(r), Pv(1 / r));
  }
  return t.exponent = function(i) {
    return arguments.length ? (r = +i, n()) : r;
  }, _r(t);
}
function tc() {
  var e = ec(ol());
  return e.copy = function() {
    return $i(e, tc()).exponent(e.exponent());
  }, dt.apply(e, arguments), e;
}
function ME() {
  return tc.apply(null, arguments).exponent(0.5);
}
function Ov(e) {
  return Math.sign(e) * e * e;
}
function TE(e) {
  return Math.sign(e) * Math.sqrt(Math.abs(e));
}
function mg() {
  var e = Gs(), t = [0, 1], r = !1, n;
  function i(a) {
    var o = TE(e(a));
    return isNaN(o) ? n : r ? Math.round(o) : o;
  }
  return i.invert = function(a) {
    return e.invert(Ov(a));
  }, i.domain = function(a) {
    return arguments.length ? (e.domain(a), i) : e.domain();
  }, i.range = function(a) {
    return arguments.length ? (e.range((t = Array.from(a, ro)).map(Ov)), i) : t.slice();
  }, i.rangeRound = function(a) {
    return i.range(a).round(!0);
  }, i.round = function(a) {
    return arguments.length ? (r = !!a, i) : r;
  }, i.clamp = function(a) {
    return arguments.length ? (e.clamp(a), i) : e.clamp();
  }, i.unknown = function(a) {
    return arguments.length ? (n = a, i) : n;
  }, i.copy = function() {
    return mg(e.domain(), t).round(r).clamp(e.clamp()).unknown(n);
  }, dt.apply(i, arguments), _r(i);
}
function yg() {
  var e = [], t = [], r = [], n;
  function i() {
    var o = 0, l = Math.max(1, t.length);
    for (r = new Array(l - 1); ++o < l; ) r[o - 1] = IS(e, o / l);
    return a;
  }
  function a(o) {
    return o == null || isNaN(o = +o) ? n : t[Di(r, o)];
  }
  return a.invertExtent = function(o) {
    var l = t.indexOf(o);
    return l < 0 ? [NaN, NaN] : [l > 0 ? r[l - 1] : e[0], l < r.length ? r[l] : e[e.length - 1]];
  }, a.domain = function(o) {
    if (!arguments.length) return e.slice();
    e = [];
    for (let l of o) l != null && !isNaN(l = +l) && e.push(l);
    return e.sort(hr), i();
  }, a.range = function(o) {
    return arguments.length ? (t = Array.from(o), i()) : t.slice();
  }, a.unknown = function(o) {
    return arguments.length ? (n = o, a) : n;
  }, a.quantiles = function() {
    return r.slice();
  }, a.copy = function() {
    return yg().domain(e).range(t).unknown(n);
  }, dt.apply(a, arguments);
}
function gg() {
  var e = 0, t = 1, r = 1, n = [0.5], i = [0, 1], a;
  function o(u) {
    return u != null && u <= u ? i[Di(n, u, 0, r)] : a;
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
    return gg().domain([e, t]).range(i).unknown(a);
  }, dt.apply(_r(o), arguments);
}
function bg() {
  var e = [0.5], t = [0, 1], r, n = 1;
  function i(a) {
    return a != null && a <= a ? t[Di(e, a, 0, n)] : r;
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
    return bg().domain(e).range(t).unknown(r);
  }, dt.apply(i, arguments);
}
var Wl = /* @__PURE__ */ new Date(), Ul = /* @__PURE__ */ new Date();
function Ie(e, t, r, n) {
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
  }, i.filter = (a) => Ie((o) => {
    if (o >= o) for (; e(o), !a(o); ) o.setTime(o - 1);
  }, (o, l) => {
    if (o >= o) if (l < 0) for (; ++l <= 0; ) for (; t(o, -1), !a(o); ) ;
    else for (; --l >= 0; ) for (; t(o, 1), !a(o); ) ;
  }), r && (i.count = (a, o) => (Wl.setTime(+a), Ul.setTime(+o), e(Wl), e(Ul), Math.floor(r(Wl, Ul))), i.every = (a) => (a = Math.floor(a), !isFinite(a) || !(a > 0) ? null : a > 1 ? i.filter(n ? (o) => n(o) % a === 0 : (o) => i.count(0, o) % a === 0) : i)), i;
}
var io = Ie(() => {
}, (e, t) => {
  e.setTime(+e + t);
}, (e, t) => t - e);
io.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? Ie((t) => {
  t.setTime(Math.floor(t / e) * e);
}, (t, r) => {
  t.setTime(+t + r * e);
}, (t, r) => (r - t) / e) : io);
var W4 = io.range, Yt = 1e3, ct = Yt * 60, Gt = ct * 60, Jt = Gt * 24, rc = Jt * 7, Av = Jt * 30, ql = Jt * 365, Tr = Ie((e) => {
  e.setTime(e - e.getMilliseconds());
}, (e, t) => {
  e.setTime(+e + t * Yt);
}, (e, t) => (t - e) / Yt, (e) => e.getUTCSeconds()), U4 = Tr.range, nc = Ie((e) => {
  e.setTime(e - e.getMilliseconds() - e.getSeconds() * Yt);
}, (e, t) => {
  e.setTime(+e + t * ct);
}, (e, t) => (t - e) / ct, (e) => e.getMinutes()), q4 = nc.range, ic = Ie((e) => {
  e.setUTCSeconds(0, 0);
}, (e, t) => {
  e.setTime(+e + t * ct);
}, (e, t) => (t - e) / ct, (e) => e.getUTCMinutes()), H4 = ic.range, ac = Ie((e) => {
  e.setTime(e - e.getMilliseconds() - e.getSeconds() * Yt - e.getMinutes() * ct);
}, (e, t) => {
  e.setTime(+e + t * Gt);
}, (e, t) => (t - e) / Gt, (e) => e.getHours()), V4 = ac.range, oc = Ie((e) => {
  e.setUTCMinutes(0, 0, 0);
}, (e, t) => {
  e.setTime(+e + t * Gt);
}, (e, t) => (t - e) / Gt, (e) => e.getUTCHours()), Y4 = oc.range, Li = Ie((e) => e.setHours(0, 0, 0, 0), (e, t) => e.setDate(e.getDate() + t), (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * ct) / Jt, (e) => e.getDate() - 1), G4 = Li.range, ll = Ie((e) => {
  e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCDate(e.getUTCDate() + t);
}, (e, t) => (t - e) / Jt, (e) => e.getUTCDate() - 1), X4 = ll.range, wg = Ie((e) => {
  e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCDate(e.getUTCDate() + t);
}, (e, t) => (t - e) / Jt, (e) => Math.floor(e / Jt)), Z4 = wg.range;
function Qr(e) {
  return Ie((t) => {
    t.setDate(t.getDate() - (t.getDay() + 7 - e) % 7), t.setHours(0, 0, 0, 0);
  }, (t, r) => {
    t.setDate(t.getDate() + r * 7);
  }, (t, r) => (r - t - (r.getTimezoneOffset() - t.getTimezoneOffset()) * ct) / rc);
}
var ul = Qr(0), ao = Qr(1), DE = Qr(2), NE = Qr(3), Sn = Qr(4), $E = Qr(5), LE = Qr(6), Q4 = ul.range, J4 = ao.range, eF = DE.range, tF = NE.range, rF = Sn.range, nF = $E.range, iF = LE.range;
function Jr(e) {
  return Ie((t) => {
    t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 7 - e) % 7), t.setUTCHours(0, 0, 0, 0);
  }, (t, r) => {
    t.setUTCDate(t.getUTCDate() + r * 7);
  }, (t, r) => (r - t) / rc);
}
var sl = Jr(0), oo = Jr(1), RE = Jr(2), BE = Jr(3), En = Jr(4), zE = Jr(5), FE = Jr(6), aF = sl.range, oF = oo.range, lF = RE.range, uF = BE.range, sF = En.range, cF = zE.range, fF = FE.range, lc = Ie((e) => {
  e.setDate(1), e.setHours(0, 0, 0, 0);
}, (e, t) => {
  e.setMonth(e.getMonth() + t);
}, (e, t) => t.getMonth() - e.getMonth() + (t.getFullYear() - e.getFullYear()) * 12, (e) => e.getMonth()), dF = lc.range, uc = Ie((e) => {
  e.setUTCDate(1), e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCMonth(e.getUTCMonth() + t);
}, (e, t) => t.getUTCMonth() - e.getUTCMonth() + (t.getUTCFullYear() - e.getUTCFullYear()) * 12, (e) => e.getUTCMonth()), vF = uc.range, er = Ie((e) => {
  e.setMonth(0, 1), e.setHours(0, 0, 0, 0);
}, (e, t) => {
  e.setFullYear(e.getFullYear() + t);
}, (e, t) => t.getFullYear() - e.getFullYear(), (e) => e.getFullYear());
er.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Ie((t) => {
  t.setFullYear(Math.floor(t.getFullYear() / e) * e), t.setMonth(0, 1), t.setHours(0, 0, 0, 0);
}, (t, r) => {
  t.setFullYear(t.getFullYear() + r * e);
});
var hF = er.range, tr = Ie((e) => {
  e.setUTCMonth(0, 1), e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCFullYear(e.getUTCFullYear() + t);
}, (e, t) => t.getUTCFullYear() - e.getUTCFullYear(), (e) => e.getUTCFullYear());
tr.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Ie((t) => {
  t.setUTCFullYear(Math.floor(t.getUTCFullYear() / e) * e), t.setUTCMonth(0, 1), t.setUTCHours(0, 0, 0, 0);
}, (t, r) => {
  t.setUTCFullYear(t.getUTCFullYear() + r * e);
});
var pF = tr.range;
function xg(e, t, r, n, i, a) {
  const o = [
    [
      Tr,
      1,
      Yt
    ],
    [
      Tr,
      5,
      5 * Yt
    ],
    [
      Tr,
      15,
      15 * Yt
    ],
    [
      Tr,
      30,
      30 * Yt
    ],
    [
      a,
      1,
      ct
    ],
    [
      a,
      5,
      5 * ct
    ],
    [
      a,
      15,
      15 * ct
    ],
    [
      a,
      30,
      30 * ct
    ],
    [
      i,
      1,
      Gt
    ],
    [
      i,
      3,
      3 * Gt
    ],
    [
      i,
      6,
      6 * Gt
    ],
    [
      i,
      12,
      12 * Gt
    ],
    [
      n,
      1,
      Jt
    ],
    [
      n,
      2,
      2 * Jt
    ],
    [
      r,
      1,
      rc
    ],
    [
      t,
      1,
      Av
    ],
    [
      t,
      3,
      3 * Av
    ],
    [
      e,
      1,
      ql
    ]
  ];
  function l(s, c, f) {
    const d = c < s;
    d && ([s, c] = [c, s]);
    const h = f && typeof f.range == "function" ? f : u(s, c, f), p = h ? h.range(s, +c + 1) : [];
    return d ? p.reverse() : p;
  }
  function u(s, c, f) {
    const d = Math.abs(c - s) / f, h = qs(([, , g]) => g).right(o, d);
    if (h === o.length) return e.every(Ru(s / ql, c / ql, f));
    if (h === 0) return io.every(Math.max(Ru(s, c, f), 1));
    const [p, y] = o[d / o[h - 1][2] < o[h][2] / d ? h - 1 : h];
    return p.every(y);
  }
  return [l, u];
}
var [KE, WE] = xg(tr, uc, sl, wg, oc, ic), [UE, qE] = xg(er, lc, ul, Li, ac, nc);
function Hl(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(-1, e.m, e.d, e.H, e.M, e.S, e.L);
    return t.setFullYear(e.y), t;
  }
  return new Date(e.y, e.m, e.d, e.H, e.M, e.S, e.L);
}
function Vl(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(Date.UTC(-1, e.m, e.d, e.H, e.M, e.S, e.L));
    return t.setUTCFullYear(e.y), t;
  }
  return new Date(Date.UTC(e.y, e.m, e.d, e.H, e.M, e.S, e.L));
}
function Yn(e, t, r) {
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
function HE(e) {
  var t = e.dateTime, r = e.date, n = e.time, i = e.periods, a = e.days, o = e.shortDays, l = e.months, u = e.shortMonths, s = Gn(i), c = Xn(i), f = Gn(a), d = Xn(a), h = Gn(o), p = Xn(o), y = Gn(l), g = Xn(l), m = Gn(u), x = Xn(u), _ = {
    a: K,
    A: b,
    b: w,
    B: E,
    c: null,
    d: Iv,
    e: Iv,
    f: pk,
    g: Ak,
    G: Ek,
    H: dk,
    I: vk,
    j: hk,
    L: _g,
    m: mk,
    M: yk,
    p: S,
    q: C,
    Q: Dv,
    s: Nv,
    S: gk,
    u: bk,
    U: wk,
    V: xk,
    w: _k,
    W: Pk,
    x: null,
    X: null,
    y: Ok,
    Y: Sk,
    Z: kk,
    "%": Tv
  }, P = {
    a: k,
    A: R,
    b: z,
    B: q,
    c: null,
    d: Mv,
    e: Mv,
    f: Mk,
    g: Kk,
    G: Uk,
    H: jk,
    I: Ck,
    j: Ik,
    L: Og,
    m: Tk,
    M: Dk,
    p: X,
    q: Y,
    Q: Dv,
    s: Nv,
    S: Nk,
    u: $k,
    U: Lk,
    V: Rk,
    w: Bk,
    W: zk,
    x: null,
    X: null,
    y: Fk,
    Y: Wk,
    Z: qk,
    "%": Tv
  }, A = {
    a: F,
    A: D,
    b: L,
    B: $,
    c: W,
    d: jv,
    e: jv,
    f: uk,
    g: kv,
    G: Ev,
    H: Cv,
    I: Cv,
    j: ik,
    L: lk,
    m: nk,
    M: ak,
    p: T,
    q: rk,
    Q: ck,
    s: fk,
    S: ok,
    u: ZE,
    U: QE,
    V: JE,
    w: XE,
    W: ek,
    x: N,
    X: U,
    y: kv,
    Y: Ev,
    Z: tk,
    "%": sk
  };
  _.x = O(r, _), _.X = O(n, _), _.c = O(t, _), P.x = O(r, P), P.X = O(n, P), P.c = O(t, P);
  function O(B, V) {
    return function(Q) {
      var H = [], te = -1, ee = 0, De = B.length, we, vt, Or;
      for (Q instanceof Date || (Q = /* @__PURE__ */ new Date(+Q)); ++te < De; ) B.charCodeAt(te) === 37 && (H.push(B.slice(ee, te)), (vt = Sv[we = B.charAt(++te)]) != null ? we = B.charAt(++te) : vt = we === "e" ? " " : "0", (Or = V[we]) && (we = Or(Q, vt)), H.push(we), ee = te + 1);
      return H.push(B.slice(ee, te)), H.join("");
    };
  }
  function j(B, V) {
    return function(Q) {
      var H = Yn(1900, void 0, 1), te = M(H, B, Q += "", 0), ee, De;
      if (te != Q.length) return null;
      if ("Q" in H) return new Date(H.Q);
      if ("s" in H) return new Date(H.s * 1e3 + ("L" in H ? H.L : 0));
      if (V && !("Z" in H) && (H.Z = 0), "p" in H && (H.H = H.H % 12 + H.p * 12), H.m === void 0 && (H.m = "q" in H ? H.q : 0), "V" in H) {
        if (H.V < 1 || H.V > 53) return null;
        "w" in H || (H.w = 1), "Z" in H ? (ee = Vl(Yn(H.y, 0, 1)), De = ee.getUTCDay(), ee = De > 4 || De === 0 ? oo.ceil(ee) : oo(ee), ee = ll.offset(ee, (H.V - 1) * 7), H.y = ee.getUTCFullYear(), H.m = ee.getUTCMonth(), H.d = ee.getUTCDate() + (H.w + 6) % 7) : (ee = Hl(Yn(H.y, 0, 1)), De = ee.getDay(), ee = De > 4 || De === 0 ? ao.ceil(ee) : ao(ee), ee = Li.offset(ee, (H.V - 1) * 7), H.y = ee.getFullYear(), H.m = ee.getMonth(), H.d = ee.getDate() + (H.w + 6) % 7);
      } else ("W" in H || "U" in H) && ("w" in H || (H.w = "u" in H ? H.u % 7 : "W" in H ? 1 : 0), De = "Z" in H ? Vl(Yn(H.y, 0, 1)).getUTCDay() : Hl(Yn(H.y, 0, 1)).getDay(), H.m = 0, H.d = "W" in H ? (H.w + 6) % 7 + H.W * 7 - (De + 5) % 7 : H.w + H.U * 7 - (De + 6) % 7);
      return "Z" in H ? (H.H += H.Z / 100 | 0, H.M += H.Z % 100, Vl(H)) : Hl(H);
    };
  }
  function M(B, V, Q, H) {
    for (var te = 0, ee = V.length, De = Q.length, we, vt; te < ee; ) {
      if (H >= De) return -1;
      if (we = V.charCodeAt(te++), we === 37) {
        if (we = V.charAt(te++), vt = A[we in Sv ? V.charAt(te++) : we], !vt || (H = vt(B, Q, H)) < 0) return -1;
      } else if (we != Q.charCodeAt(H++)) return -1;
    }
    return H;
  }
  function T(B, V, Q) {
    var H = s.exec(V.slice(Q));
    return H ? (B.p = c.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function F(B, V, Q) {
    var H = h.exec(V.slice(Q));
    return H ? (B.w = p.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function D(B, V, Q) {
    var H = f.exec(V.slice(Q));
    return H ? (B.w = d.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function L(B, V, Q) {
    var H = m.exec(V.slice(Q));
    return H ? (B.m = x.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function $(B, V, Q) {
    var H = y.exec(V.slice(Q));
    return H ? (B.m = g.get(H[0].toLowerCase()), Q + H[0].length) : -1;
  }
  function W(B, V, Q) {
    return M(B, t, V, Q);
  }
  function N(B, V, Q) {
    return M(B, r, V, Q);
  }
  function U(B, V, Q) {
    return M(B, n, V, Q);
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
  function C(B) {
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
var Sv = {
  "-": "",
  _: " ",
  0: "0"
}, Le = /^\s*\d+/, VE = /^%/, YE = /[\\^$*+?|[\]().{}]/g;
function se(e, t, r) {
  var n = e < 0 ? "-" : "", i = (n ? -e : e) + "", a = i.length;
  return n + (a < r ? new Array(r - a + 1).join(t) + i : i);
}
function GE(e) {
  return e.replace(YE, "\\$&");
}
function Gn(e) {
  return new RegExp("^(?:" + e.map(GE).join("|") + ")", "i");
}
function Xn(e) {
  return new Map(e.map((t, r) => [t.toLowerCase(), r]));
}
function XE(e, t, r) {
  var n = Le.exec(t.slice(r, r + 1));
  return n ? (e.w = +n[0], r + n[0].length) : -1;
}
function ZE(e, t, r) {
  var n = Le.exec(t.slice(r, r + 1));
  return n ? (e.u = +n[0], r + n[0].length) : -1;
}
function QE(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.U = +n[0], r + n[0].length) : -1;
}
function JE(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.V = +n[0], r + n[0].length) : -1;
}
function ek(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.W = +n[0], r + n[0].length) : -1;
}
function Ev(e, t, r) {
  var n = Le.exec(t.slice(r, r + 4));
  return n ? (e.y = +n[0], r + n[0].length) : -1;
}
function kv(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.y = +n[0] + (+n[0] > 68 ? 1900 : 2e3), r + n[0].length) : -1;
}
function tk(e, t, r) {
  var n = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(t.slice(r, r + 6));
  return n ? (e.Z = n[1] ? 0 : -(n[2] + (n[3] || "00")), r + n[0].length) : -1;
}
function rk(e, t, r) {
  var n = Le.exec(t.slice(r, r + 1));
  return n ? (e.q = n[0] * 3 - 3, r + n[0].length) : -1;
}
function nk(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.m = n[0] - 1, r + n[0].length) : -1;
}
function jv(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.d = +n[0], r + n[0].length) : -1;
}
function ik(e, t, r) {
  var n = Le.exec(t.slice(r, r + 3));
  return n ? (e.m = 0, e.d = +n[0], r + n[0].length) : -1;
}
function Cv(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.H = +n[0], r + n[0].length) : -1;
}
function ak(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.M = +n[0], r + n[0].length) : -1;
}
function ok(e, t, r) {
  var n = Le.exec(t.slice(r, r + 2));
  return n ? (e.S = +n[0], r + n[0].length) : -1;
}
function lk(e, t, r) {
  var n = Le.exec(t.slice(r, r + 3));
  return n ? (e.L = +n[0], r + n[0].length) : -1;
}
function uk(e, t, r) {
  var n = Le.exec(t.slice(r, r + 6));
  return n ? (e.L = Math.floor(n[0] / 1e3), r + n[0].length) : -1;
}
function sk(e, t, r) {
  var n = VE.exec(t.slice(r, r + 1));
  return n ? r + n[0].length : -1;
}
function ck(e, t, r) {
  var n = Le.exec(t.slice(r));
  return n ? (e.Q = +n[0], r + n[0].length) : -1;
}
function fk(e, t, r) {
  var n = Le.exec(t.slice(r));
  return n ? (e.s = +n[0], r + n[0].length) : -1;
}
function Iv(e, t) {
  return se(e.getDate(), t, 2);
}
function dk(e, t) {
  return se(e.getHours(), t, 2);
}
function vk(e, t) {
  return se(e.getHours() % 12 || 12, t, 2);
}
function hk(e, t) {
  return se(1 + Li.count(er(e), e), t, 3);
}
function _g(e, t) {
  return se(e.getMilliseconds(), t, 3);
}
function pk(e, t) {
  return _g(e, t) + "000";
}
function mk(e, t) {
  return se(e.getMonth() + 1, t, 2);
}
function yk(e, t) {
  return se(e.getMinutes(), t, 2);
}
function gk(e, t) {
  return se(e.getSeconds(), t, 2);
}
function bk(e) {
  var t = e.getDay();
  return t === 0 ? 7 : t;
}
function wk(e, t) {
  return se(ul.count(er(e) - 1, e), t, 2);
}
function Pg(e) {
  var t = e.getDay();
  return t >= 4 || t === 0 ? Sn(e) : Sn.ceil(e);
}
function xk(e, t) {
  return e = Pg(e), se(Sn.count(er(e), e) + (er(e).getDay() === 4), t, 2);
}
function _k(e) {
  return e.getDay();
}
function Pk(e, t) {
  return se(ao.count(er(e) - 1, e), t, 2);
}
function Ok(e, t) {
  return se(e.getFullYear() % 100, t, 2);
}
function Ak(e, t) {
  return e = Pg(e), se(e.getFullYear() % 100, t, 2);
}
function Sk(e, t) {
  return se(e.getFullYear() % 1e4, t, 4);
}
function Ek(e, t) {
  var r = e.getDay();
  return e = r >= 4 || r === 0 ? Sn(e) : Sn.ceil(e), se(e.getFullYear() % 1e4, t, 4);
}
function kk(e) {
  var t = e.getTimezoneOffset();
  return (t > 0 ? "-" : (t *= -1, "+")) + se(t / 60 | 0, "0", 2) + se(t % 60, "0", 2);
}
function Mv(e, t) {
  return se(e.getUTCDate(), t, 2);
}
function jk(e, t) {
  return se(e.getUTCHours(), t, 2);
}
function Ck(e, t) {
  return se(e.getUTCHours() % 12 || 12, t, 2);
}
function Ik(e, t) {
  return se(1 + ll.count(tr(e), e), t, 3);
}
function Og(e, t) {
  return se(e.getUTCMilliseconds(), t, 3);
}
function Mk(e, t) {
  return Og(e, t) + "000";
}
function Tk(e, t) {
  return se(e.getUTCMonth() + 1, t, 2);
}
function Dk(e, t) {
  return se(e.getUTCMinutes(), t, 2);
}
function Nk(e, t) {
  return se(e.getUTCSeconds(), t, 2);
}
function $k(e) {
  var t = e.getUTCDay();
  return t === 0 ? 7 : t;
}
function Lk(e, t) {
  return se(sl.count(tr(e) - 1, e), t, 2);
}
function Ag(e) {
  var t = e.getUTCDay();
  return t >= 4 || t === 0 ? En(e) : En.ceil(e);
}
function Rk(e, t) {
  return e = Ag(e), se(En.count(tr(e), e) + (tr(e).getUTCDay() === 4), t, 2);
}
function Bk(e) {
  return e.getUTCDay();
}
function zk(e, t) {
  return se(oo.count(tr(e) - 1, e), t, 2);
}
function Fk(e, t) {
  return se(e.getUTCFullYear() % 100, t, 2);
}
function Kk(e, t) {
  return e = Ag(e), se(e.getUTCFullYear() % 100, t, 2);
}
function Wk(e, t) {
  return se(e.getUTCFullYear() % 1e4, t, 4);
}
function Uk(e, t) {
  var r = e.getUTCDay();
  return e = r >= 4 || r === 0 ? En(e) : En.ceil(e), se(e.getUTCFullYear() % 1e4, t, 4);
}
function qk() {
  return "+0000";
}
function Tv() {
  return "%";
}
function Dv(e) {
  return +e;
}
function Nv(e) {
  return Math.floor(+e / 1e3);
}
var an, Sg, Hk, Eg, Vk;
Yk({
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
function Yk(e) {
  return an = HE(e), Sg = an.format, Hk = an.parse, Eg = an.utcFormat, Vk = an.utcParse, an;
}
function Gk(e) {
  return new Date(e);
}
function Xk(e) {
  return e instanceof Date ? +e : +/* @__PURE__ */ new Date(+e);
}
function sc(e, t, r, n, i, a, o, l, u, s) {
  var c = Gs(), f = c.invert, d = c.domain, h = s(".%L"), p = s(":%S"), y = s("%I:%M"), g = s("%I %p"), m = s("%a %d"), x = s("%b %d"), _ = s("%B"), P = s("%Y");
  function A(O) {
    return (u(O) < O ? h : l(O) < O ? p : o(O) < O ? y : a(O) < O ? g : n(O) < O ? i(O) < O ? m : x : r(O) < O ? _ : P)(O);
  }
  return c.invert = function(O) {
    return new Date(f(O));
  }, c.domain = function(O) {
    return arguments.length ? d(Array.from(O, Xk)) : d().map(Gk);
  }, c.ticks = function(O) {
    var j = d();
    return e(j[0], j[j.length - 1], O ?? 10);
  }, c.tickFormat = function(O, j) {
    return j == null ? A : s(j);
  }, c.nice = function(O) {
    var j = d();
    return (!O || typeof O.range != "function") && (O = t(j[0], j[j.length - 1], O ?? 10)), O ? d(vg(j, O)) : c;
  }, c.copy = function() {
    return $i(c, sc(e, t, r, n, i, a, o, l, u, s));
  }, c;
}
function Zk() {
  return dt.apply(sc(UE, qE, er, lc, ul, Li, ac, nc, Tr, Sg).domain([new Date(2e3, 0, 1), new Date(2e3, 0, 2)]), arguments);
}
function Qk() {
  return dt.apply(sc(KE, WE, tr, uc, sl, ll, oc, ic, Tr, Eg).domain([Date.UTC(2e3, 0, 1), Date.UTC(2e3, 0, 2)]), arguments);
}
function cl() {
  var e = 0, t = 1, r, n, i, a, o = Ve, l = !1, u;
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
      var h, p;
      return arguments.length ? ([h, p] = d, o = f(h, p), s) : [o(0), o(1)];
    };
  }
  return s.range = c($n), s.rangeRound = c(Ys), s.unknown = function(f) {
    return arguments.length ? (u = f, s) : u;
  }, function(f) {
    return a = f, r = f(e), n = f(t), i = r === n ? 0 : 1 / (n - r), s;
  };
}
function Pr(e, t) {
  return t.domain(e.domain()).interpolator(e.interpolator()).clamp(e.clamp()).unknown(e.unknown());
}
function kg() {
  var e = _r(cl()(Ve));
  return e.copy = function() {
    return Pr(e, kg());
  }, ir.apply(e, arguments);
}
function jg() {
  var e = Qs(cl()).domain([1, 10]);
  return e.copy = function() {
    return Pr(e, jg()).base(e.base());
  }, ir.apply(e, arguments);
}
function Cg() {
  var e = Js(cl());
  return e.copy = function() {
    return Pr(e, Cg()).constant(e.constant());
  }, ir.apply(e, arguments);
}
function cc() {
  var e = ec(cl());
  return e.copy = function() {
    return Pr(e, cc()).exponent(e.exponent());
  }, ir.apply(e, arguments);
}
function Jk() {
  return cc.apply(null, arguments).exponent(0.5);
}
function Ig() {
  var e = [], t = Ve;
  function r(n) {
    if (n != null && !isNaN(n = +n)) return t((Di(e, n, 1) - 1) / (e.length - 1));
  }
  return r.domain = function(n) {
    if (!arguments.length) return e.slice();
    e = [];
    for (let i of n) i != null && !isNaN(i = +i) && e.push(i);
    return e.sort(hr), r;
  }, r.interpolator = function(n) {
    return arguments.length ? (t = n, r) : t;
  }, r.range = function() {
    return e.map((n, i) => t(i / (e.length - 1)));
  }, r.quantiles = function(n) {
    return Array.from({ length: n + 1 }, (i, a) => CS(e, a / n));
  }, r.copy = function() {
    return Ig(t).domain(e);
  }, ir.apply(r, arguments);
}
function fl() {
  var e = 0, t = 0.5, r = 1, n = 1, i, a, o, l, u, s = Ve, c, f = !1, d;
  function h(y) {
    return isNaN(y = +y) ? d : (y = 0.5 + ((y = +c(y)) - a) * (n * y < n * a ? l : u), s(f ? Math.max(0, Math.min(1, y)) : y));
  }
  h.domain = function(y) {
    return arguments.length ? ([e, t, r] = y, i = c(e = +e), a = c(t = +t), o = c(r = +r), l = i === a ? 0 : 0.5 / (a - i), u = a === o ? 0 : 0.5 / (o - a), n = a < i ? -1 : 1, h) : [
      e,
      t,
      r
    ];
  }, h.clamp = function(y) {
    return arguments.length ? (f = !!y, h) : f;
  }, h.interpolator = function(y) {
    return arguments.length ? (s = y, h) : s;
  };
  function p(y) {
    return function(g) {
      var m, x, _;
      return arguments.length ? ([m, x, _] = g, s = sE(y, [
        m,
        x,
        _
      ]), h) : [
        s(0),
        s(0.5),
        s(1)
      ];
    };
  }
  return h.range = p($n), h.rangeRound = p(Ys), h.unknown = function(y) {
    return arguments.length ? (d = y, h) : d;
  }, function(y) {
    return c = y, i = y(e), a = y(t), o = y(r), l = i === a ? 0 : 0.5 / (a - i), u = a === o ? 0 : 0.5 / (o - a), n = a < i ? -1 : 1, h;
  };
}
function Mg() {
  var e = _r(fl()(Ve));
  return e.copy = function() {
    return Pr(e, Mg());
  }, ir.apply(e, arguments);
}
function Tg() {
  var e = Qs(fl()).domain([
    0.1,
    1,
    10
  ]);
  return e.copy = function() {
    return Pr(e, Tg()).base(e.base());
  }, ir.apply(e, arguments);
}
function Dg() {
  var e = Js(fl());
  return e.copy = function() {
    return Pr(e, Dg()).constant(e.constant());
  }, ir.apply(e, arguments);
}
function fc() {
  var e = ec(fl());
  return e.copy = function() {
    return Pr(e, fc()).exponent(e.exponent());
  }, ir.apply(e, arguments);
}
function ej() {
  return fc.apply(null, arguments).exponent(0.5);
}
var Ng = /* @__PURE__ */ C1({
  scaleBand: () => Vs,
  scaleDiverging: () => Mg,
  scaleDivergingLog: () => Tg,
  scaleDivergingPow: () => fc,
  scaleDivergingSqrt: () => ej,
  scaleDivergingSymlog: () => Dg,
  scaleIdentity: () => dg,
  scaleImplicit: () => Bu,
  scaleLinear: () => fg,
  scaleLog: () => hg,
  scaleOrdinal: () => Hs,
  scalePoint: () => TS,
  scalePow: () => tc,
  scaleQuantile: () => yg,
  scaleQuantize: () => gg,
  scaleRadial: () => mg,
  scaleSequential: () => kg,
  scaleSequentialLog: () => jg,
  scaleSequentialPow: () => cc,
  scaleSequentialQuantile: () => Ig,
  scaleSequentialSqrt: () => Jk,
  scaleSequentialSymlog: () => Cg,
  scaleSqrt: () => ME,
  scaleSymlog: () => pg,
  scaleThreshold: () => bg,
  scaleTime: () => Zk,
  scaleUtc: () => Qk,
  tickFormat: () => cg
});
function tj(e) {
  var t = Ng;
  if (e in t && typeof t[e] == "function") return t[e]();
  var r = "scale".concat(Ai(e));
  if (r in t && typeof t[r] == "function") return t[r]();
}
function $v(e, t, r) {
  if (typeof e == "function") return e.copy().domain(t).range(r);
  if (e != null) {
    var n = tj(e);
    if (n != null)
      return n.domain(t).range(r), n;
  }
}
function dl(e, t, r, n) {
  if (!(r == null || n == null))
    return typeof e.scale == "function" ? $v(e.scale, r, n) : $v(t, r, n);
}
function rj(e) {
  return "scale".concat(Ai(e));
}
function nj(e) {
  return rj(e) in Ng;
}
var $g = (e, t, r) => {
  if (e != null) {
    var { scale: n, type: i } = e;
    if (n === "auto")
      return i === "category" && r && (r.indexOf("LineChart") >= 0 || r.indexOf("AreaChart") >= 0 || r.indexOf("ComposedChart") >= 0 && !t) ? "point" : i === "category" ? "band" : "linear";
    if (typeof n == "string") return nj(n) ? n : "point";
  }
};
function ij(e, t) {
  for (var r = 0, n = e.length, i = e[0] < e[e.length - 1]; r < n; ) {
    var a = Math.floor((r + n) / 2);
    (i ? e[a] < t : e[a] > t) ? r = a + 1 : n = a;
  }
  return r;
}
function Lg(e, t) {
  if (e) {
    var r = t ?? e.domain(), n = r.map((a) => {
      var o;
      return (o = e(a)) !== null && o !== void 0 ? o : 0;
    }), i = e.range();
    if (!(r.length === 0 || i.length < 2))
      return (a) => {
        var o, l, u = ij(n, a);
        if (u <= 0) return r[0];
        if (u >= r.length) return r[r.length - 1];
        var s = (o = n[u - 1]) !== null && o !== void 0 ? o : 0, c = (l = n[u]) !== null && l !== void 0 ? l : 0;
        return Math.abs(a - s) <= Math.abs(a - c) ? r[u - 1] : r[u];
      };
  }
}
function aj(e) {
  if (e != null)
    return "invert" in e && typeof e.invert == "function" ? e.invert.bind(e) : Lg(e, void 0);
}
function Lv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function lo(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Lv(Object(r), !0).forEach(function(n) {
      oj(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Lv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function oj(e, t, r) {
  return (t = lj(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function lj(e) {
  var t = uj(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function uj(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Wu = [0, "auto"], Ee = {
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
}, Rg = (e, t) => e.cartesianAxis.xAxis[t], ar = (e, t) => {
  var r = Rg(e, t);
  return r ?? Ee;
}, ke = {
  allowDataOverflow: !1,
  allowDecimals: !0,
  allowDuplicatedCategory: !0,
  angle: 0,
  dataKey: void 0,
  domain: Wu,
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
}, Bg = (e, t) => e.cartesianAxis.yAxis[t], or = (e, t) => {
  var r = Bg(e, t);
  return r ?? ke;
}, sj = {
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
}, dc = (e, t) => {
  var r = e.cartesianAxis.zAxis[t];
  return r ?? sj;
}, Pe = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return ar(e, r);
    case "yAxis":
      return or(e, r);
    case "zAxis":
      return dc(e, r);
    case "angleAxis":
      return Tn(e, r);
    case "radiusAxis":
      return Mi(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, cj = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return ar(e, r);
    case "yAxis":
      return or(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, en = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return ar(e, r);
    case "yAxis":
      return or(e, r);
    case "angleAxis":
      return Tn(e, r);
    case "radiusAxis":
      return Mi(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, zg = (e) => e.graphicalItems.cartesianItems.some((t) => t.type === "bar") || e.graphicalItems.polarItems.some((t) => t.type === "radialBar");
function vc(e, t) {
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
var Ri = (e) => e.graphicalItems.cartesianItems, fj = I([pe, Ti], vc), hc = (e, t, r) => e.filter(r).filter((n) => t?.includeHidden === !0 ? !0 : !n.hide), Ln = I([
  Ri,
  Pe,
  fj
], hc, { memoizeOptions: { resultEqualityCheck: rl } }), Fg = I([Ln], (e) => e.filter((t) => t.type === "area" || t.type === "bar").filter(el)), Kg = (e) => e.filter((t) => !("stackId" in t) || t.stackId === void 0), dj = I([Ln], Kg), pc = (e) => e.map((t) => t.data).filter(Boolean).flat(1), vj = I([Ln], (e) => e.some((t) => !t.data)), Wg = I([Ln], pc, { memoizeOptions: { resultEqualityCheck: rl } }), mc = (e, t) => {
  var { chartData: r = [], dataStartIndex: n, dataEndIndex: i } = t;
  return e.length > 0 ? e : r.slice(n, i + 1);
}, yc = I([Wg, Ci], mc), Ug = (e, t, r) => t?.dataKey != null ? e.map((n) => ({ value: ue(n, t.dataKey) })) : r.length > 0 ? r.map((n) => n.dataKey).flatMap((n) => e.map((i) => ({ value: ue(i, n) }))) : e.map((n) => ({ value: n })), qg = (e, t, r, n, i, a) => {
  var { chartData: o = [], dataStartIndex: l, dataEndIndex: u } = n, s = Ug(e, t, r);
  return i && t?.dataKey != null && a.length > 0 ? [...o.slice(l, u + 1).map((c) => ({ value: ue(c, t.dataKey) })).filter((c) => c.value != null), ...s] : s;
}, Bi = I([
  yc,
  Pe,
  Ln,
  Ci,
  vj,
  Wg
], qg);
function xn(e) {
  if (Dt(e) || e instanceof Date) {
    var t = Number(e);
    if (ie(t)) return t;
  }
}
function Rv(e) {
  if (Array.isArray(e)) {
    var t = [xn(e[0]), xn(e[1])];
    return It(t) ? t : void 0;
  }
  var r = xn(e);
  if (r != null)
    return [r, r];
}
function Lt(e) {
  return e.map(xn).filter(Xe);
}
function hj(e, t) {
  var r = xn(e), n = xn(t);
  return r == null && n == null ? 0 : r == null ? -1 : n == null ? 1 : r - n;
}
var pj = I([Bi], (e) => e?.map((t) => t.value).sort(hj));
function Hg(e, t) {
  switch (e) {
    case "xAxis":
      return t.direction === "x";
    case "yAxis":
      return t.direction === "y";
    default:
      return !1;
  }
}
function mj(e, t, r) {
  if (!r) return [];
  if (!r.length) return [];
  var n;
  if (typeof t == "number" && !_t(t)) n = t;
  else if (Array.isArray(t)) {
    var i = Lt(t);
    i.length > 0 && (n = Math.max(...i));
  }
  return n == null ? [] : Lt(r.flatMap((a) => {
    var o = ue(e, a.dataKey), l, u;
    if (Array.isArray(o) ? [l, u] = o : l = u = o, !(!ie(l) || !ie(u)))
      return [n - l, n + u];
  }));
}
var Me = (e) => en(e, $e(e), Nn(e)), kn = I([Me], (e) => e?.dataKey), yj = I([
  Fg,
  Ci,
  Me
], Ky), Vg = (e, t, r, n) => {
  var i = t.reduce((a, o) => {
    if (o.stackId == null) return a;
    var l = a[o.stackId];
    return l == null && (l = []), l.push(o), a[o.stackId] = l, a;
  }, {});
  return Object.fromEntries(Object.entries(i).map((a) => {
    var [o, l] = a, u = n ? [...l].reverse() : l;
    return [o, {
      stackedData: tP(e, u.map(Jo), r),
      graphicalItems: u
    }];
  }));
}, uo = I([
  yj,
  Fg,
  Ii,
  $y
], Vg), Yg = (e, t, r, n) => {
  var { dataStartIndex: i, dataEndIndex: a } = t;
  if (n == null && r !== "zAxis") {
    var o = aP(e, i, a);
    if (!(o != null && o[0] === 0 && o[1] === 0))
      return o;
  }
}, gj = I([Pe], (e) => e.allowDataOverflow), gc = (e) => {
  var t;
  if (e == null || !("domain" in e)) return Wu;
  if (e.domain != null) return e.domain;
  if ("ticks" in e && e.ticks != null) {
    if (e.type === "number") {
      var r = Lt(e.ticks);
      return [Math.min(...r), Math.max(...r)];
    }
    if (e.type === "category") return e.ticks.map(String);
  }
  return (t = e?.domain) !== null && t !== void 0 ? t : Wu;
}, bc = I([Pe], gc), wc = I([bc, gj], ky), bj = I([
  uo,
  At,
  pe,
  wc
], Yg, { memoizeOptions: { resultEqualityCheck: tl } }), vl = (e) => e.errorBars, wj = (e, t, r) => e.flatMap((n) => t[n.id]).filter(Boolean).filter((n) => Hg(r, n)), so = function() {
  for (var t = arguments.length, r = new Array(t), n = 0; n < t; n++) r[n] = arguments[n];
  var i = r.filter(Boolean);
  if (i.length !== 0) {
    var a = i.flat();
    return [Math.min(...a), Math.max(...a)];
  }
}, xc = function(t, r, n, i, a) {
  var o = arguments.length > 5 && arguments[5] !== void 0 ? arguments[5] : [], l, u;
  if (n.length > 0 && n.forEach((s) => {
    var c, f = s.data != null ? [...s.data] : o, d = (c = i[s.id]) === null || c === void 0 ? void 0 : c.filter((h) => Hg(a, h));
    f.forEach((h) => {
      var p, y = ue(h, (p = r.dataKey) !== null && p !== void 0 ? p : s.dataKey), g = mj(h, y, d);
      if (g.length >= 2) {
        var m = Math.min(...g), x = Math.max(...g);
        (l == null || m < l) && (l = m), (u == null || x > u) && (u = x);
      }
      var _ = Rv(y);
      _ != null && (l = l == null ? _[0] : Math.min(l, _[0]), u = u == null ? _[1] : Math.max(u, _[1]));
    });
  }), r?.dataKey != null && n.length === 0 && t.forEach((s) => {
    var c = Rv(ue(s, r.dataKey));
    c != null && (l = l == null ? c[0] : Math.min(l, c[0]), u = u == null ? c[1] : Math.max(u, c[1]));
  }), ie(l) && ie(u)) return [l, u];
}, xj = I([
  yc,
  Pe,
  dj,
  vl,
  pe,
  rS
], xc, { memoizeOptions: { resultEqualityCheck: tl } });
function _j(e) {
  var { value: t } = e;
  if (Dt(t) || t instanceof Date) return t;
}
var Pj = (e, t, r) => {
  var n = e.map(_j).filter((i) => i != null);
  return r && (t.dataKey == null || t.allowDuplicatedCategory && em(n)) ? (0, Sy.default)(0, e.length) : t.allowDuplicatedCategory ? n : Array.from(new Set(n));
}, Gg = (e) => e.referenceElements.dots, Rn = (e, t, r) => e.filter((n) => n.ifOverflow === "extendDomain").filter((n) => t === "xAxis" ? n.xAxisId === r : n.yAxisId === r), Oj = I([
  Gg,
  pe,
  Ti
], Rn), Xg = (e) => e.referenceElements.areas, Aj = I([
  Xg,
  pe,
  Ti
], Rn), Zg = (e) => e.referenceElements.lines, Sj = I([
  Zg,
  pe,
  Ti
], Rn), Qg = (e, t) => {
  if (e != null) {
    var r = Lt(e.map((n) => t === "xAxis" ? n.x : n.y));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, Ej = I(Oj, pe, Qg), Jg = (e, t) => {
  if (e != null) {
    var r = Lt(e.flatMap((n) => [t === "xAxis" ? n.x1 : n.y1, t === "xAxis" ? n.x2 : n.y2]));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, kj = I([Aj, pe], Jg);
function jj(e) {
  var t;
  if (e.x != null) return Lt([e.x]);
  var r = (t = e.segment) === null || t === void 0 ? void 0 : t.map((n) => n.x);
  return r == null || r.length === 0 ? [] : Lt(r);
}
function Cj(e) {
  var t;
  if (e.y != null) return Lt([e.y]);
  var r = (t = e.segment) === null || t === void 0 ? void 0 : t.map((n) => n.y);
  return r == null || r.length === 0 ? [] : Lt(r);
}
var e0 = (e, t) => {
  if (e != null) {
    var r = e.flatMap((n) => t === "xAxis" ? jj(n) : Cj(n));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, Ij = I(Ej, I([Sj, pe], e0), kj, (e, t, r) => so(e, r, t)), _c = (e, t, r, n, i, a, o, l) => r ?? aS(t, o === "vertical" && l === "xAxis" || o === "horizontal" && l === "yAxis" ? so(n, a, i) : so(a, i), e.allowDataOverflow), Mj = I([
  Pe,
  bc,
  wc,
  bj,
  xj,
  Ij,
  ae,
  pe
], _c, { memoizeOptions: { resultEqualityCheck: tl } }), Tj = [0, 1], Pc = (e, t, r, n, i, a, o) => {
  if (!((e == null || r == null || r.length === 0) && o === void 0)) {
    var { dataKey: l, type: u } = e, s = ft(t, a);
    if (s && l == null) {
      var c;
      return (0, Sy.default)(0, (c = r?.length) !== null && c !== void 0 ? c : 0);
    }
    return u === "category" ? Pj(n, e, s) : i === "expand" && !s ? Tj : o;
  }
}, Oc = I([
  Pe,
  ae,
  yc,
  Bi,
  Ii,
  pe,
  Mj
], Pc), Ft = I([
  Pe,
  zg,
  Fs
], $g), Ac = (e, t, r) => {
  var { niceTicks: n } = t;
  if (n !== "none") {
    var i = gc(t), a = Array.isArray(i) && (i[0] === "auto" || i[1] === "auto");
    if ((n === "snap125" || n === "adaptive") && t != null && t.tickCount && It(e)) {
      if (a) return Yd(e, t.tickCount, t.allowDecimals, n);
      if (t.type === "number") return Gd(e, t.tickCount, t.allowDecimals, n);
    }
    if (n === "auto" && r === "linear" && t != null && t.tickCount) {
      if (a && It(e)) return Yd(e, t.tickCount, t.allowDecimals, "adaptive");
      if (t.type === "number" && It(e)) return Gd(e, t.tickCount, t.allowDecimals, "adaptive");
    }
  }
}, Sc = I([
  Oc,
  en,
  Ft
], Ac), Ec = (e, t, r, n) => {
  if (n !== "angleAxis" && e?.type === "number" && It(t) && Array.isArray(r) && r.length > 0) {
    var i, a, o = t[0], l = (i = r[0]) !== null && i !== void 0 ? i : 0, u = t[1], s = (a = r[r.length - 1]) !== null && a !== void 0 ? a : 0;
    return [Math.min(o, l), Math.max(u, s)];
  }
  return t;
}, Dj = I([
  Pe,
  Oc,
  Sc,
  pe
], Ec), Nj = I(Bi, Pe, (e, t) => {
  if (!(!t || t.type !== "number")) {
    var r = 1 / 0, n = Array.from(Lt(e.map((f) => f.value))).sort((f, d) => f - d), i = n[0], a = n[n.length - 1];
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
}), t0 = I(Nj, ae, Ny, Ce, (e, t, r, n, i) => i, (e, t, r, n, i) => {
  if (!ie(e)) return 0;
  var a = t === "vertical" ? n.height : n.width;
  if (i === "gap") return e * a / 2;
  if (i === "no-gap") {
    var o = Ue(r, e * a), l = e * a / 2;
    return l - o - (l - o) / a * o;
  }
  return 0;
}), $j = (e, t, r) => {
  var n = ar(e, t);
  return n == null || typeof n.padding != "string" ? 0 : t0(e, "xAxis", t, r, n.padding);
}, Lj = (e, t, r) => {
  var n = or(e, t);
  return n == null || typeof n.padding != "string" ? 0 : t0(e, "yAxis", t, r, n.padding);
}, Rj = I(ar, $j, (e, t) => {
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
}), Bj = I(or, Lj, (e, t) => {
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
}), zj = I([
  Ce,
  Rj,
  Ho,
  qo,
  (e, t, r) => r
], (e, t, r, n, i) => {
  var { padding: a } = n;
  return i ? [a.left, r.width - a.right] : [e.left + t.left, e.left + e.width - t.right];
}), Fj = I([
  Ce,
  ae,
  Bj,
  Ho,
  qo,
  (e, t, r) => r
], (e, t, r, n, i, a) => {
  var { padding: o } = i;
  return a ? [n.height - o.bottom, o.top] : t === "horizontal" ? [e.top + e.height - r.bottom, e.top + r.top] : [e.top + r.top, e.top + e.height - r.bottom];
}), zi = (e, t, r, n) => {
  var i;
  switch (t) {
    case "xAxis":
      return zj(e, r, n);
    case "yAxis":
      return Fj(e, r, n);
    case "zAxis":
      return (i = dc(e, r)) === null || i === void 0 ? void 0 : i.range;
    case "angleAxis":
      return zy(e);
    case "radiusAxis":
      return Fy(e, r);
    default:
      return;
  }
}, r0 = I([Pe, zi], Zo), Kj = I([Ft, Dj], Wy), kc = I([
  Pe,
  Ft,
  Kj,
  r0
], dl), jc = (e, t, r, n) => {
  if (!(r == null || r.dataKey == null)) {
    var { type: i, scale: a } = r;
    if (ft(e, n) && (i === "number" || a !== "auto")) return t.map((o) => o.value);
  }
}, Cc = I([
  ae,
  Bi,
  en,
  pe
], jc), hl = I([kc], nl), mF = I([kc], aj), yF = I([kc, pj], Lg), gF = I([
  Ln,
  vl,
  pe
], wj);
function n0(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
var pl = (e, t) => t, ml = (e, t, r) => r, Wj = I(Wo, pl, ml, (e, t, r) => e.filter((n) => n.orientation === t).filter((n) => n.mirror === r).sort(n0)), Uj = I(Uo, pl, ml, (e, t, r) => e.filter((n) => n.orientation === t).filter((n) => n.mirror === r).sort(n0)), i0 = (e, t) => ({
  width: e.width,
  height: t.height
}), qj = (e, t) => ({
  width: typeof t.width == "number" ? t.width : 60,
  height: e.height
}), a0 = I(Ce, ar, i0), Hj = (e, t, r) => {
  switch (t) {
    case "top":
      return e.top;
    case "bottom":
      return r - e.bottom;
    default:
      return 0;
  }
}, Vj = (e, t, r) => {
  switch (t) {
    case "left":
      return e.left;
    case "right":
      return r - e.right;
    default:
      return 0;
  }
}, Yj = I(nr, Ce, Wj, pl, ml, (e, t, r, n, i) => {
  var a = {}, o;
  return r.forEach((l) => {
    var u = i0(t, l);
    o == null && (o = Hj(t, n, e));
    var s = n === "top" && !i || n === "bottom" && i;
    a[l.id] = o - Number(s) * u.height, o += (s ? -1 : 1) * u.height;
  }), a;
}), Gj = I(rr, Ce, Uj, pl, ml, (e, t, r, n, i) => {
  var a = {}, o;
  return r.forEach((l) => {
    var u = qj(t, l);
    o == null && (o = Vj(t, n, e));
    var s = n === "left" && !i || n === "right" && i;
    a[l.id] = o - Number(s) * u.width, o += (s ? -1 : 1) * u.width;
  }), a;
}), Xj = (e, t) => {
  var r = ar(e, t);
  if (r != null)
    return Yj(e, r.orientation, r.mirror);
}, Zj = I([
  Ce,
  ar,
  Xj,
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
}), Qj = (e, t) => {
  var r = or(e, t);
  if (r != null)
    return Gj(e, r.orientation, r.mirror);
}, Jj = I([
  Ce,
  or,
  Qj,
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
}), o0 = I(Ce, or, (e, t) => ({
  width: typeof t.width == "number" ? t.width : 60,
  height: e.height
})), Bv = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return a0(e, r).width;
    case "yAxis":
      return o0(e, r).height;
    default:
      return;
  }
}, l0 = (e, t, r, n) => {
  if (r != null) {
    var { allowDuplicatedCategory: i, type: a, dataKey: o } = r, l = ft(e, n), u = t.map((c) => c.value), s = u.filter((c) => c != null);
    if (o && l && a === "category" && i && em(s)) return u;
  }
}, Fi = I([
  ae,
  Bi,
  Pe,
  pe
], l0), zv = I([
  ae,
  cj,
  Ft,
  hl,
  Fi,
  Cc,
  zi,
  Sc,
  pe
], (e, t, r, n, i, a, o, l, u) => {
  if (t != null) {
    var s = ft(e, u);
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
}), u0 = (e, t, r, n, i, a, o, l, u) => {
  if (!(t == null || n == null)) {
    var s = ft(e, u), { type: c, ticks: f, tickCount: d } = t, h = r === "scaleBand" && typeof n.bandwidth == "function" ? n.bandwidth() / 2 : 2, p = c === "category" && n.bandwidth ? n.bandwidth() / h : 0;
    p = u === "angleAxis" && a != null && a.length >= 2 ? Ne(a[0] - a[1]) * 2 * p : p;
    var y = f || i;
    return y ? y.map((g, m) => {
      var x = o ? o.indexOf(g) : g, _ = n.map(x);
      return ie(_) ? {
        index: m,
        coordinate: _ + p,
        value: g,
        offset: p
      } : null;
    }).filter(Xe) : s && l ? l.map((g, m) => {
      var x = n.map(g);
      return ie(x) ? {
        coordinate: x + p,
        value: g,
        index: m,
        offset: p
      } : null;
    }).filter(Xe) : n.ticks ? n.ticks(d).map((g, m) => {
      var x = n.map(g);
      return ie(x) ? {
        coordinate: x + p,
        value: g,
        index: m,
        offset: p
      } : null;
    }).filter(Xe) : n.domain().map((g, m) => {
      var x = n.map(g);
      return ie(x) ? {
        coordinate: x + p,
        value: o ? o[g] : g,
        index: m,
        offset: p
      } : null;
    }).filter(Xe);
  }
}, s0 = I([
  ae,
  en,
  Ft,
  hl,
  Sc,
  zi,
  Fi,
  Cc,
  pe
], u0), c0 = (e, t, r, n, i, a, o) => {
  if (!(t == null || r == null || n == null || n[0] === n[1])) {
    var l = ft(e, o), { tickCount: u } = t, s = 0;
    return s = o === "angleAxis" && n?.length >= 2 ? Ne(n[0] - n[1]) * 2 * s : s, l && a ? a.map((c, f) => {
      var d = r.map(c);
      return ie(d) ? {
        coordinate: d + s,
        value: c,
        index: f,
        offset: s
      } : null;
    }).filter(Xe) : r.ticks ? r.ticks(u).map((c, f) => {
      var d = r.map(c);
      return ie(d) ? {
        coordinate: d + s,
        value: c,
        index: f,
        offset: s
      } : null;
    }).filter(Xe) : r.domain().map((c, f) => {
      var d = r.map(c);
      return ie(d) ? {
        coordinate: d + s,
        value: i ? i[c] : c,
        index: f,
        offset: s
      } : null;
    }).filter(Xe);
  }
}, Rt = I([
  ae,
  en,
  hl,
  zi,
  Fi,
  Cc,
  pe
], c0), Bt = I(Pe, hl, (e, t) => {
  if (!(e == null || t == null))
    return lo(lo({}, e), {}, { scale: t });
}), e2 = I([I([
  Pe,
  Ft,
  Oc,
  r0
], dl)], nl), bF = I((e, t, r) => dc(e, r), e2, (e, t) => {
  if (!(e == null || t == null))
    return lo(lo({}, e), {}, { scale: t });
}), t2 = I([
  ae,
  Wo,
  Uo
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
}), r2 = (e, t, r) => {
  var n;
  return (n = e.renderedTicks[t]) === null || n === void 0 ? void 0 : n[r];
}, wF = I([r2], (e) => {
  if (!(!e || e.length === 0))
    return (t) => {
      var r, n = 1 / 0, i = e[0];
      for (var a of e) {
        var o = Math.abs(a.coordinate - t);
        o < n && (n = o, i = a);
      }
      return (r = i) === null || r === void 0 ? void 0 : r.value;
    };
}), f0 = (e) => e.options.defaultTooltipEventType, d0 = (e) => e.options.validateTooltipEventTypes;
function v0(e, t, r) {
  if (e == null) return t;
  var n = e ? "axis" : "item";
  return r == null ? t : r.includes(n) ? n : t;
}
function Ki(e, t) {
  return v0(t, f0(e), d0(e));
}
function n2(e) {
  return G((t) => Ki(t, e));
}
var h0 = (e, t) => {
  var r, n = Number(t);
  if (!(_t(n) || t == null))
    return n >= 0 ? e == null || (r = e[n]) === null || r === void 0 ? void 0 : r.value : void 0;
}, i2 = (e) => e.tooltip.settings, fr = {
  active: !1,
  index: null,
  dataKey: void 0,
  graphicalItemId: void 0,
  coordinate: void 0
}, a2 = {
  itemInteraction: {
    click: fr,
    hover: fr
  },
  axisInteraction: {
    click: fr,
    hover: fr
  },
  keyboardInteraction: fr,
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
}, p0 = qe({
  name: "tooltip",
  initialState: a2,
  reducers: {
    addTooltipEntrySettings: {
      reducer(e, t) {
        e.tooltipItemPayloads.push(t.payload);
      },
      prepare: ye()
    },
    replaceTooltipEntrySettings: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = st(e).tooltipItemPayloads.indexOf(r);
        i > -1 && (e.tooltipItemPayloads[i] = n);
      },
      prepare: ye()
    },
    removeTooltipEntrySettings: {
      reducer(e, t) {
        var r = st(e).tooltipItemPayloads.indexOf(t.payload);
        r > -1 && e.tooltipItemPayloads.splice(r, 1);
      },
      prepare: ye()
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
}), { addTooltipEntrySettings: o2, replaceTooltipEntrySettings: l2, removeTooltipEntrySettings: u2, setTooltipSettingsState: s2, setActiveMouseOverItemIndex: m0, mouseLeaveItem: c2, mouseLeaveChart: y0, setActiveClickItemIndex: f2, setMouseOverAxisIndex: g0, setMouseClickAxisIndex: d2, setSyncInteraction: ni, setKeyboardInteraction: co } = p0.actions, v2 = p0.reducer;
function Fv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function fa(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Fv(Object(r), !0).forEach(function(n) {
      h2(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Fv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function h2(e, t, r) {
  return (t = p2(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function p2(e) {
  var t = m2(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function m2(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function y2(e, t, r) {
  return t === "axis" ? r === "click" ? e.axisInteraction.click : e.axisInteraction.hover : r === "click" ? e.itemInteraction.click : e.itemInteraction.hover;
}
function g2(e) {
  return e.index != null;
}
var b0 = (e, t, r, n) => {
  if (t == null) return fr;
  var i = y2(e, t, r);
  if (i == null) return fr;
  if (i.active) return i;
  if (e.keyboardInteraction.active) return e.keyboardInteraction;
  if (e.syncInteraction.active && e.syncInteraction.index != null) return e.syncInteraction;
  var a = e.settings.active === !0;
  if (g2(i)) {
    if (a) return fa(fa({}, i), {}, { active: !0 });
  } else if (n != null) return {
    active: !0,
    coordinate: void 0,
    dataKey: void 0,
    index: n,
    graphicalItemId: void 0
  };
  return fa(fa({}, fr), {}, { coordinate: i.coordinate });
};
function b2(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (e instanceof Date) {
    var t = e.valueOf();
    return Number.isFinite(t) ? t : void 0;
  }
  var r = Number(e);
  return Number.isFinite(r) ? r : void 0;
}
function w2(e, t) {
  var r = b2(e), n = t[0], i = t[1];
  return r === void 0 ? !1 : r >= Math.min(n, i) && r <= Math.max(n, i);
}
function x2(e, t, r) {
  if (r == null || t == null) return !0;
  var n = ue(e, t);
  return n == null || !It(r) ? !0 : w2(n, r);
}
var ai = (e, t, r, n) => {
  var i = e?.index;
  if (i == null) return null;
  var a = Number(i);
  if (!ie(a)) return i;
  var o = 0, l = 1 / 0;
  t.length > 0 && (l = t.length - 1);
  var u = Math.max(o, Math.min(a, l)), s = t[u];
  return s == null || x2(s, r, n) ? String(u) : null;
}, w0 = (e, t, r, n, i, a, o) => {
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
}, x0 = (e, t, r, n) => {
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
}, _0 = (e) => e.options.tooltipPayloadSearcher, Bn = (e) => e.tooltip;
function Kv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Wv(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Kv(Object(r), !0).forEach(function(n) {
      _2(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Kv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function _2(e, t, r) {
  return (t = P2(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function P2(e) {
  var t = O2(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function O2(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function A2(e) {
  if (typeof e == "string" || typeof e == "number") return e;
}
function S2(e) {
  if (typeof e == "string" || typeof e == "number" || typeof e == "boolean") return e;
}
function E2(e) {
  if (typeof e == "string" || typeof e == "number") return e;
  if (typeof e == "function") return (t) => e(t);
}
function Uv(e) {
  if (typeof e == "string") return e;
}
function k2(e) {
  if (!(e == null || typeof e != "object"))
    return {
      name: "name" in e ? A2(e.name) : void 0,
      unit: "unit" in e ? S2(e.unit) : void 0,
      dataKey: "dataKey" in e ? E2(e.dataKey) : void 0,
      payload: "payload" in e ? e.payload : void 0,
      color: "color" in e ? Uv(e.color) : void 0,
      fill: "fill" in e ? Uv(e.fill) : void 0
    };
}
function j2(e, t) {
  return e ?? t;
}
var P0 = (e, t, r, n, i, a, o) => {
  if (!(t == null || a == null)) {
    var { chartData: l, computedData: u, dataStartIndex: s, dataEndIndex: c } = r;
    return e.reduce((f, d) => {
      var h, { dataDefinedOnItem: p, settings: y } = d, g = j2(p, l), m = Array.isArray(g) ? Ym(g, s, c) : g, x = (h = y?.dataKey) !== null && h !== void 0 ? h : n, _ = y?.nameKey, P;
      if (n && Array.isArray(m) && !Array.isArray(m[0]) && o === "axis" ? P = tm(m, n, i) : P = a(m, t, u, _), Array.isArray(P)) P.forEach((O) => {
        var j, M, T = k2(O), F = T?.name, D = T?.dataKey, L = T?.payload, $ = Wv(Wv({}, y), {}, {
          name: F,
          unit: T?.unit,
          color: (j = T?.color) !== null && j !== void 0 ? j : y?.color,
          fill: (M = T?.fill) !== null && M !== void 0 ? M : y?.fill
        });
        f.push(Yf({
          tooltipEntrySettings: $,
          dataKey: D,
          payload: L,
          value: ue(L, D),
          name: F == null ? void 0 : String(F)
        }));
      });
      else {
        var A;
        f.push(Yf({
          tooltipEntrySettings: y,
          dataKey: x,
          payload: P,
          value: ue(P, x),
          name: (A = ue(P, _)) !== null && A !== void 0 ? A : y?.name
        }));
      }
      return f;
    }, []);
  }
}, Ic = I([
  Me,
  zg,
  Fs
], $g), C2 = I([(e) => e.graphicalItems.cartesianItems, (e) => e.graphicalItems.polarItems], (e, t) => [...e, ...t]), I2 = I([$e, Nn], vc), tn = I([
  C2,
  Me,
  I2
], hc, { memoizeOptions: { resultEqualityCheck: rl } }), M2 = I([tn], (e) => e.filter(el)), O0 = I([tn], pc, { memoizeOptions: { resultEqualityCheck: rl } }), T2 = I([tn], (e) => e.some((t) => !t.data)), Ur = I([O0, At], mc), D2 = I([
  M2,
  At,
  Me
], Ky), Mc = I([
  Ur,
  Me,
  tn,
  At,
  T2,
  O0
], qg), A0 = I([Me], gc), S0 = I([A0, I([Me], (e) => e.allowDataOverflow)], ky), N2 = I([
  I([
    D2,
    I([tn], (e) => e.filter(el)),
    Ii,
    $y
  ], Vg),
  At,
  $e,
  S0
], Yg), $2 = I([
  Ur,
  Me,
  I([tn], Kg),
  vl,
  $e,
  iS
], xc, { memoizeOptions: { resultEqualityCheck: tl } }), L2 = I([I([
  Gg,
  $e,
  Nn
], Rn), $e], Qg), R2 = I([I([
  Xg,
  $e,
  Nn
], Rn), $e], Jg), B2 = I([
  Me,
  A0,
  S0,
  N2,
  $2,
  I([
    L2,
    I([I([
      Zg,
      $e,
      Nn
    ], Rn), $e], e0),
    R2
  ], so),
  ae,
  $e
], _c), jn = I([
  Me,
  ae,
  Ur,
  Mc,
  Ii,
  $e,
  B2
], Pc), z2 = I([
  jn,
  Me,
  Ic
], Ac), F2 = I([
  Me,
  jn,
  z2,
  $e
], Ec), E0 = (e) => zi(e, $e(e), Nn(e), !1), k0 = I([Me, E0], Zo), K2 = I([
  Me,
  Ic,
  F2,
  k0
], dl), j0 = I([K2], nl), W2 = I([
  ae,
  Mc,
  Me,
  $e
], l0), U2 = I([
  ae,
  Mc,
  Me,
  $e
], jc), q2 = (e, t, r, n, i, a, o, l) => {
  if (t) {
    var { type: u } = t, s = ft(e, l);
    if (n) {
      var c = r === "scaleBand" && n.bandwidth ? n.bandwidth() / 2 : 2, f = u === "category" && n.bandwidth ? n.bandwidth() / c : 0;
      return f = l === "angleAxis" && i != null && i?.length >= 2 ? Ne(i[0] - i[1]) * 2 * f : f, s && o ? o.map((d, h) => {
        var p = n.map(d);
        return ie(p) ? {
          coordinate: p + f,
          value: d,
          index: h,
          offset: f
        } : null;
      }).filter(Xe) : n.domain().map((d, h) => {
        var p = n.map(d);
        return ie(p) ? {
          coordinate: p + f,
          value: a ? a[d] : d,
          index: h,
          offset: f
        } : null;
      }).filter(Xe);
    }
  }
}, lr = I([
  ae,
  Me,
  Ic,
  j0,
  E0,
  W2,
  U2,
  $e
], q2), Tc = I([
  f0,
  d0,
  i2
], (e, t, r) => v0(r.shared, e, t)), C0 = (e) => e.tooltip.settings.trigger, Dc = (e) => e.tooltip.settings.defaultIndex, Wi = I([
  Bn,
  Tc,
  C0,
  Dc
], b0), gr = I([
  Wi,
  Ur,
  kn,
  jn
], ai), I0 = I([lr, gr], h0), Nc = I([Wi], (e) => {
  if (e)
    return e.dataKey;
}), M0 = I([Wi], (e) => {
  if (e)
    return e.graphicalItemId;
}), T0 = I([
  Bn,
  Tc,
  C0,
  Dc
], x0), H2 = I([
  rr,
  nr,
  ae,
  Ce,
  lr,
  Dc,
  T0
], w0), V2 = I([Wi, H2], (e, t) => e != null && e.coordinate ? e.coordinate : t), Y2 = I([Wi], (e) => {
  var t;
  return (t = e?.active) !== null && t !== void 0 ? t : !1;
}), G2 = I([
  T0,
  gr,
  At,
  kn,
  I0,
  _0,
  Tc
], P0), X2 = I([G2], (e) => {
  if (e != null) {
    var t = e.map((r) => r.payload).filter((r) => r != null);
    return Array.from(new Set(t));
  }
});
function qv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Hv(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? qv(Object(r), !0).forEach(function(n) {
      Z2(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : qv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function Z2(e, t, r) {
  return (t = Q2(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function Q2(e) {
  var t = J2(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function J2(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var eC = () => G(Me), tC = () => {
  var e = eC(), t = G(lr), r = G(j0);
  return $t(!e || !r ? void 0 : Hv(Hv({}, e), {}, { scale: r }), t);
};
function Vv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function on(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Vv(Object(r), !0).forEach(function(n) {
      rC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Vv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function rC(e, t, r) {
  return (t = nC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function nC(e) {
  var t = iC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function iC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var aC = (e, t, r, n) => {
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
}, oC = (e, t, r, n) => {
  var i = t.find((s) => s && s.index === r);
  if (i) {
    if (e === "centric") {
      var a = i.coordinate, { radius: o } = n;
      return on(on(on({}, n), ce(n.cx, n.cy, o, a)), {}, {
        angle: a,
        radius: o
      });
    }
    var l = i.coordinate, { angle: u } = n;
    return on(on(on({}, n), ce(n.cx, n.cy, l, u)), {}, {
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
function lC(e, t) {
  var { relativeX: r, relativeY: n } = e;
  return r >= t.left && r <= t.left + t.width && n >= t.top && n <= t.top + t.height;
}
var D0 = (e, t, r, n, i) => {
  var a, o = (a = t?.length) !== null && a !== void 0 ? a : 0;
  if (o <= 1 || e == null) return 0;
  if (n === "angleAxis" && i != null && Math.abs(Math.abs(i[1] - i[0]) - 360) <= 1e-6) for (var l = 0; l < o; l++) {
    var u, s, c, f, d, h = l > 0 ? (u = r[l - 1]) === null || u === void 0 ? void 0 : u.coordinate : (s = r[o - 1]) === null || s === void 0 ? void 0 : s.coordinate, p = (c = r[l]) === null || c === void 0 ? void 0 : c.coordinate, y = l >= o - 1 ? (f = r[0]) === null || f === void 0 ? void 0 : f.coordinate : (d = r[l + 1]) === null || d === void 0 ? void 0 : d.coordinate, g = void 0;
    if (!(h == null || p == null || y == null))
      if (Ne(p - h) !== Ne(y - p)) {
        var m = [];
        if (Ne(y - p) === Ne(i[1] - i[0])) {
          g = y;
          var x = p + i[1] - i[0];
          m[0] = Math.min(x, (x + h) / 2), m[1] = Math.max(x, (x + h) / 2);
        } else {
          g = h;
          var _ = y + i[1] - i[0];
          m[0] = Math.min(p, (_ + p) / 2), m[1] = Math.max(p, (_ + p) / 2);
        }
        var P = [Math.min(p, (g + p) / 2), Math.max(p, (g + p) / 2)];
        if (e > P[0] && e <= P[1] || e >= m[0] && e <= m[1]) {
          var A;
          return (A = r[l]) === null || A === void 0 ? void 0 : A.index;
        }
      } else {
        var O = Math.min(h, y), j = Math.max(h, y);
        if (e > (O + p) / 2 && e <= (j + p) / 2) {
          var M;
          return (M = r[l]) === null || M === void 0 ? void 0 : M.index;
        }
      }
  }
  else if (t) for (var T = 0; T < o; T++) {
    var F = t[T];
    if (F != null) {
      var D = t[T + 1], L = t[T - 1];
      if (T === 0 && D != null && e <= (F.coordinate + D.coordinate) / 2 || T === o - 1 && L != null && e > (F.coordinate + L.coordinate) / 2 || T > 0 && T < o - 1 && L != null && D != null && e > (F.coordinate + L.coordinate) / 2 && e <= (F.coordinate + D.coordinate) / 2) return F.index;
    }
  }
  return -1;
}, N0 = () => G(Fs), $c = (e, t) => t, $0 = (e, t, r) => r, Lc = (e, t, r, n) => n, uC = I(lr, (e) => (0, To.default)(e, (t) => t.coordinate)), Rc = I([
  Bn,
  $c,
  $0,
  Lc
], b0), Bc = I([
  Rc,
  Ur,
  kn,
  jn
], ai), sC = (e, t, r) => {
  if (t != null) {
    var n = Bn(e);
    return t === "axis" ? r === "hover" ? n.axisInteraction.hover.dataKey : n.axisInteraction.click.dataKey : r === "hover" ? n.itemInteraction.hover.dataKey : n.itemInteraction.click.dataKey;
  }
}, L0 = I([
  Bn,
  $c,
  $0,
  Lc
], x0), fo = I([
  rr,
  nr,
  ae,
  Ce,
  lr,
  Lc,
  L0
], w0), cC = I([Rc, fo], (e, t) => {
  var r;
  return (r = e.coordinate) !== null && r !== void 0 ? r : t;
}), R0 = I([lr, Bc], h0), fC = I([
  L0,
  Bc,
  At,
  kn,
  R0,
  _0,
  $c
], P0), dC = I([Rc, Bc], (e, t) => ({
  isActive: e.active && t != null,
  activeIndex: t
})), vC = (e, t, r, n, i, a, o) => {
  if (!(!e || !r || !n || !i) && lC(e, o)) {
    var l = D0(oP(e, t), a, i, r, n), u = aC(t, i, l, e);
    return {
      activeIndex: String(l),
      activeCoordinate: u
    };
  }
}, hC = (e, t, r, n, i, a, o) => {
  if (!(!e || !n || !i || !a || !r)) {
    var l = VA(e, r);
    if (l) {
      var u = D0(lP(l, t), o, a, n, i), s = oC(t, a, u, l);
      return {
        activeIndex: String(u),
        activeCoordinate: s
      };
    }
  }
}, pC = (e, t, r, n, i, a, o, l) => {
  if (!(!e || !t || !n || !i || !a))
    return t === "horizontal" || t === "vertical" ? vC(e, t, n, i, a, o, l) : hC(e, t, r, n, i, a, o);
}, mC = I((e) => e.zIndex.zIndexMap, (e, t) => t, (e, t, r) => r, (e, t, r) => {
  if (t != null) {
    var n = e[t];
    if (n != null)
      return r ? n.panoramaElement : n.element;
  }
}), yC = I((e) => e.zIndex.zIndexMap, (e) => {
  var t = Object.keys(e).map((r) => parseInt(r, 10)).concat(Object.values(ge));
  return Array.from(new Set(t)).sort((r, n) => r - n);
}, { memoizeOptions: { resultEqualityCheck: bS } });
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
function Gv(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Yv(Object(r), !0).forEach(function(n) {
      gC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Yv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function gC(e, t, r) {
  return (t = bC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function bC(e) {
  var t = wC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function wC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var xC = { zIndexMap: Object.values(ge).reduce((e, t) => Gv(Gv({}, e), {}, { [t]: {
  element: void 0,
  panoramaElement: void 0,
  consumers: 0
} }), {}) }, _C = new Set(Object.values(ge));
function PC(e) {
  return _C.has(e);
}
var B0 = qe({
  name: "zIndex",
  initialState: xC,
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
      prepare: ye()
    },
    unregisterZIndexPortal: {
      reducer: (e, t) => {
        var { zIndex: r } = t.payload;
        e.zIndexMap[r] && (e.zIndexMap[r].consumers -= 1, e.zIndexMap[r].consumers <= 0 && !PC(r) && delete e.zIndexMap[r]);
      },
      prepare: ye()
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
      prepare: ye()
    },
    unregisterZIndexPortalElement: {
      reducer: (e, t) => {
        var { zIndex: r } = t.payload;
        e.zIndexMap[r] && (t.payload.isPanorama ? e.zIndexMap[r].panoramaElement = void 0 : e.zIndexMap[r].element = void 0);
      },
      prepare: ye()
    }
  }
}), { registerZIndexPortal: OC, unregisterZIndexPortal: Yl, registerZIndexPortalElement: AC, unregisterZIndexPortalElement: SC } = B0.actions, EC = B0.reducer;
function Te(e) {
  var { zIndex: t, children: r } = e, n = BP() && t !== void 0 && t !== 0, i = Se(), a = (0, v.useRef)(void 0), o = (0, v.useRef)(/* @__PURE__ */ new Set()), l = de(), u = G((c) => mC(c, t, i));
  if ((0, v.useLayoutEffect)(() => {
    if (!n) {
      var c = o.current;
      c.forEach((d) => {
        l(Yl({ zIndex: d }));
      }), c.clear(), a.current = void 0;
      return;
    }
    if (o.current.has(t) || (l(OC({ zIndex: t })), o.current.add(t)), u) {
      a.current = u;
      var f = o.current;
      f.forEach((d) => {
        d !== t && (l(Yl({ zIndex: d })), f.delete(d));
      });
    }
  }, [
    l,
    t,
    n,
    u
  ]), (0, v.useLayoutEffect)(() => {
    var c = o.current;
    return () => {
      c.forEach((f) => {
        l(Yl({ zIndex: f }));
      }), c.clear();
    };
  }, [l]), !n) return r;
  var s = u ?? a.current;
  return s ? /* @__PURE__ */ (0, us.createPortal)(r, s) : null;
}
function Uu() {
  return Uu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Uu.apply(null, arguments);
}
function Xv(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function da(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Xv(Object(r), !0).forEach(function(n) {
      kC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Xv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function kC(e, t, r) {
  return (t = jC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function jC(e) {
  var t = CC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function CC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function IC(e) {
  var { cursor: t, cursorComp: r, cursorProps: n } = e;
  return /* @__PURE__ */ (0, v.isValidElement)(t) ? /* @__PURE__ */ (0, v.cloneElement)(t, n) : /* @__PURE__ */ (0, v.createElement)(r, n);
}
function MC(e) {
  var t, { coordinate: r, payload: n, index: i, offset: a, tooltipAxisBandSize: o, layout: l, cursor: u, tooltipEventType: s, chartName: c } = e, f = r, d = n, h = i;
  if (!u || !f || c !== "ScatterChart" && s !== "axis") return null;
  var p, y, g;
  if (c === "ScatterChart")
    p = f, y = uA, g = ge.cursorLine;
  else if (c === "BarChart")
    p = sA(l, f, a, o), y = xy, g = ge.cursorRectangle;
  else if (l === "radial" && nm(f)) {
    var { cx: m, cy: x, radius: _, startAngle: P, endAngle: A } = Py(f);
    p = {
      cx: m,
      cy: x,
      startAngle: P,
      endAngle: A,
      innerRadius: _,
      outerRadius: _
    }, y = Ay, g = ge.cursorLine;
  } else
    p = { points: ZA(l, f, a) }, y = yn, g = ge.cursorLine;
  var O = typeof u == "object" && "className" in u ? u.className : void 0, j = da(da(da(da({
    stroke: "#ccc",
    pointerEvents: "none"
  }, a), p), Zt(u)), {}, {
    payload: d,
    payloadIndex: h,
    className: ne("recharts-tooltip-cursor", O)
  });
  return /* @__PURE__ */ v.createElement(Te, { zIndex: (t = e.zIndex) !== null && t !== void 0 ? t : g }, /* @__PURE__ */ v.createElement(IC, {
    cursor: u,
    cursorComp: y,
    cursorProps: j
  }));
}
function TC(e) {
  var t = tC(), r = ny(), n = xr(), i = N0();
  return t == null || r == null || n == null || i == null ? null : /* @__PURE__ */ v.createElement(MC, Uu({}, e, {
    offset: r,
    layout: n,
    tooltipAxisBandSize: t,
    chartName: i
  }));
}
var z0 = /* @__PURE__ */ (0, v.createContext)(null), DC = () => (0, v.useContext)(z0), NC = /* @__PURE__ */ J(((e, t) => {
  var r = Object.prototype.hasOwnProperty, n = "~";
  function i() {
  }
  Object.create && (i.prototype = /* @__PURE__ */ Object.create(null), new i().__proto__ || (n = !1));
  function a(s, c, f) {
    this.fn = s, this.context = c, this.once = f || !1;
  }
  function o(s, c, f, d, h) {
    if (typeof f != "function") throw new TypeError("The listener must be a function");
    var p = new a(f, d || s, h), y = n ? n + c : c;
    return s._events[y] ? s._events[y].fn ? s._events[y] = [s._events[y], p] : s._events[y].push(p) : (s._events[y] = p, s._eventsCount++), s;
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
    for (var h = 0, p = d.length, y = new Array(p); h < p; h++) y[h] = d[h].fn;
    return y;
  }, u.prototype.listenerCount = function(c) {
    var f = n ? n + c : c, d = this._events[f];
    return d ? d.fn ? 1 : d.length : 0;
  }, u.prototype.emit = function(c, f, d, h, p, y) {
    var g = n ? n + c : c;
    if (!this._events[g]) return !1;
    var m = this._events[g], x = arguments.length, _, P;
    if (m.fn) {
      switch (m.once && this.removeListener(c, m.fn, void 0, !0), x) {
        case 1:
          return m.fn.call(m.context), !0;
        case 2:
          return m.fn.call(m.context, f), !0;
        case 3:
          return m.fn.call(m.context, f, d), !0;
        case 4:
          return m.fn.call(m.context, f, d, h), !0;
        case 5:
          return m.fn.call(m.context, f, d, h, p), !0;
        case 6:
          return m.fn.call(m.context, f, d, h, p, y), !0;
      }
      for (P = 1, _ = new Array(x - 1); P < x; P++) _[P - 1] = arguments[P];
      m.fn.apply(m.context, _);
    } else {
      var A = m.length, O;
      for (P = 0; P < A; P++)
        switch (m[P].once && this.removeListener(c, m[P].fn, void 0, !0), x) {
          case 1:
            m[P].fn.call(m[P].context);
            break;
          case 2:
            m[P].fn.call(m[P].context, f);
            break;
          case 3:
            m[P].fn.call(m[P].context, f, d);
            break;
          case 4:
            m[P].fn.call(m[P].context, f, d, h);
            break;
          default:
            if (!_) for (O = 1, _ = new Array(x - 1); O < x; O++) _[O - 1] = arguments[O];
            m[P].fn.apply(m[P].context, _);
        }
    }
    return !0;
  }, u.prototype.on = function(c, f, d) {
    return o(this, c, f, d, !1);
  }, u.prototype.once = function(c, f, d) {
    return o(this, c, f, d, !0);
  }, u.prototype.removeListener = function(c, f, d, h) {
    var p = n ? n + c : c;
    if (!this._events[p]) return this;
    if (!f)
      return l(this, p), this;
    var y = this._events[p];
    if (y.fn)
      y.fn === f && (!h || y.once) && (!d || y.context === d) && l(this, p);
    else {
      for (var g = 0, m = [], x = y.length; g < x; g++) (y[g].fn !== f || h && !y[g].once || d && y[g].context !== d) && m.push(y[g]);
      m.length ? this._events[p] = m.length === 1 ? m[0] : m : l(this, p);
    }
    return this;
  }, u.prototype.removeAllListeners = function(c) {
    var f;
    return c ? (f = n ? n + c : c, this._events[f] && l(this, f)) : (this._events = new i(), this._eventsCount = 0), this;
  }, u.prototype.off = u.prototype.removeListener, u.prototype.addListener = u.prototype.on, u.prefixed = n, u.EventEmitter = u, typeof t < "u" && (t.exports = u);
})), $C = /* @__PURE__ */ nt(NC(), 1), LC = $C.default, wi = new LC(), qu = "recharts.syncEvent.tooltip", Zv = "recharts.syncEvent.brush", Ui = (e, t) => {
  if (t && Array.isArray(e)) {
    var r = Number.parseInt(t, 10);
    if (!_t(r))
      return e[r];
  }
}, F0 = qe({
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
}), RC = F0.reducer, { createEventEmitter: BC } = F0.actions;
function zC(e) {
  return e.tooltip.syncInteraction;
}
var FC = {
  chartData: void 0,
  computedData: void 0,
  dataStartIndex: 0,
  dataEndIndex: 0
}, K0 = qe({
  name: "chartData",
  initialState: FC,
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
}), { setChartData: Qv, setDataStartEndIndexes: KC, setComputedData: xF } = K0.actions, WC = K0.reducer, UC = ["x", "y"];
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
function ln(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Jv(Object(r), !0).forEach(function(n) {
      qC(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Jv(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function qC(e, t, r) {
  return (t = HC(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function HC(e) {
  var t = VC(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function VC(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function YC(e, t) {
  if (e == null) return {};
  var r, n, i = GC(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function GC(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function XC() {
  var e = G(Ks), t = G(Ws), r = de(), n = G(Ly), i = G(lr), a = xr(), o = Vo();
  (0, v.useEffect)(() => {
    if (e == null) return Ot;
    var l = (u, s, c) => {
      if (t !== c && e === u) {
        if (s.payload.active === !1) {
          r(ni({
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
            var d = s.payload.coordinate, { x: h, y: p } = d, y = YC(d, UC), { x: g, y: m, width: x, height: _ } = s.payload.sourceViewBox, P = ln(ln({}, y), {}, {
              x: o.x + (x ? (h - g) / x : 0) * o.width,
              y: o.y + (_ ? (p - m) / _ : 0) * o.height
            });
            r(ln(ln({}, s), {}, { payload: ln(ln({}, s.payload), {}, { coordinate: P }) }));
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
            r(ni({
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
            r(ni({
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
          var { x: j, y: M } = O, T = Math.min(j, o.x + o.width), F = Math.min(M, o.y + o.height), D = {
            x: a === "horizontal" ? A.coordinate : T,
            y: a === "horizontal" ? F : A.coordinate
          };
          r(ni({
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
    return wi.on(qu, l), () => {
      wi.off(qu, l);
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
function ZC() {
  var e = G(Ks), t = G(Ws), r = de();
  (0, v.useEffect)(() => {
    if (e == null) return Ot;
    var n = (i, a, o) => {
      t !== o && e === i && r(KC(a));
    };
    return wi.on(Zv, n), () => {
      wi.off(Zv, n);
    };
  }, [
    r,
    t,
    e
  ]);
}
function QC() {
  var e = de();
  (0, v.useEffect)(() => {
    e(BC());
  }, [e]), XC(), ZC();
}
function JC(e, t, r, n, i, a) {
  var o = G((p) => sC(p, e, t)), l = G(M0), u = G(Ws), s = G(Ks), c = G(Ly), f = G(zC), d = f?.sourceViewBox != null, h = Vo();
  (0, v.useEffect)(() => {
    if (!d && s != null && u != null) {
      var p = ni({
        active: a,
        coordinate: r,
        dataKey: o,
        index: i,
        label: typeof n == "number" ? String(n) : n,
        sourceViewBox: h,
        graphicalItemId: l
      });
      wi.emit(qu, s, p, u);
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
    h
  ]);
}
function eh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function th(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? eh(Object(r), !0).forEach(function(n) {
      eI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : eh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function eI(e, t, r) {
  return (t = tI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function tI(e) {
  var t = rI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function rI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function nI(e) {
  return e.dataKey;
}
function iI(e, t) {
  return /* @__PURE__ */ v.isValidElement(e) ? /* @__PURE__ */ v.cloneElement(e, t) : typeof e == "function" ? /* @__PURE__ */ v.createElement(e, t) : /* @__PURE__ */ v.createElement(LO, t);
}
var rh = [], aI = {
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
function _F(e) {
  var t, r, n = me(e, aI), { active: i, allowEscapeViewBox: a, animationDuration: o, animationEasing: l, content: u, filterNull: s, isAnimationActive: c, offset: f, payloadUniqBy: d, position: h, reverseDirection: p, useTranslate3d: y, wrapperStyle: g, cursor: m, shared: x, trigger: _, defaultIndex: P, portal: A, axisId: O } = n, j = de(), M = typeof P == "number" ? String(P) : P;
  (0, v.useEffect)(() => {
    j(s2({
      shared: x,
      trigger: _,
      axisId: O,
      active: i,
      defaultIndex: M
    }));
  }, [
    j,
    x,
    _,
    O,
    i,
    M
  ]);
  var T = Vo(), F = my(), D = n2(x), { activeIndex: L, isActive: $ } = (t = G((Y) => dC(Y, D, _, M))) !== null && t !== void 0 ? t : {}, W = G((Y) => fC(Y, D, _, M)), N = G((Y) => R0(Y, D, _, M)), U = G((Y) => cC(Y, D, _, M)), K = W, b = DC(), w = (r = i ?? $) !== null && r !== void 0 ? r : !1, [E, S] = gm([K, w]), C = D === "axis" ? N : void 0;
  JC(D, _, U, C, L, w);
  var k = A ?? b;
  if (k == null || T == null || D == null) return null;
  var R = K ?? rh;
  w || (R = rh), s && R.length && (R = vm(R.filter((Y) => Y.value != null && (Y.hide !== !0 || n.includeHidden)), d, nI));
  var z = R.length > 0, q = th(th({}, n), {}, {
    payload: R,
    label: C,
    active: w,
    activeIndex: L,
    coordinate: U,
    accessibilityLayer: F
  }), X = /* @__PURE__ */ v.createElement(YO, {
    allowEscapeViewBox: a,
    animationDuration: o,
    animationEasing: l,
    isAnimationActive: c,
    active: w,
    coordinate: U,
    hasPayload: z,
    offset: f,
    position: h,
    reverseDirection: p,
    useTranslate3d: y,
    viewBox: T,
    wrapperStyle: g,
    lastBoundingBox: E,
    innerRef: S,
    hasPortalFromProps: !!A
  }, iI(u, q));
  return /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ (0, us.createPortal)(X, k), w && /* @__PURE__ */ v.createElement(TC, {
    cursor: m,
    tooltipEventType: D,
    coordinate: U,
    payload: R,
    index: L
  }));
}
var yl = (e) => null;
yl.displayName = "Cell";
function oI(e, t, r) {
  return (t = lI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function lI(e) {
  var t = uI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function uI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var sI = class {
  constructor(e) {
    oI(this, "cache", /* @__PURE__ */ new Map()), this.maxSize = e;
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
function nh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function cI(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? nh(Object(r), !0).forEach(function(n) {
      fI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : nh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function fI(e, t, r) {
  return (t = dI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function dI(e) {
  var t = vI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function vI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var W0 = cI({}, {
  cacheSize: 2e3,
  enableCache: !0
}), ih = new sI(W0.cacheSize), hI = {
  position: "absolute",
  top: "-20000px",
  left: 0,
  padding: 0,
  margin: 0,
  border: "none",
  whiteSpace: "pre"
}, ah = "recharts_measurement_span";
function pI(e, t) {
  var r = t.fontSize || "", n = t.fontFamily || "", i = t.fontWeight || "", a = t.fontStyle || "", o = t.letterSpacing || "", l = t.textTransform || "";
  return "".concat(e, "|").concat(r, "|").concat(n, "|").concat(i, "|").concat(a, "|").concat(o, "|").concat(l);
}
var oh = (e, t) => {
  try {
    var r = document.getElementById(ah);
    r || (r = document.createElement("span"), r.setAttribute("id", ah), r.setAttribute("aria-hidden", "true"), document.body.appendChild(r)), Object.assign(r.style, hI, t), r.textContent = "".concat(e);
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
}, oi = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
  if (t == null || Cn.isSsr) return {
    width: 0,
    height: 0
  };
  if (!W0.enableCache) return oh(t, r);
  var n = pI(t, r), i = ih.get(n);
  if (i) return i;
  var a = oh(t, r);
  return ih.set(n, a), a;
}, U0;
function mI(e, t, r) {
  return (t = yI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function yI(e) {
  var t = gI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function gI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var lh = /(-?\d+(?:\.\d+)?[a-zA-Z%]*)([*/])(-?\d+(?:\.\d+)?[a-zA-Z%]*)/, uh = /(-?\d+(?:\.\d+)?[a-zA-Z%]*)([+-])(-?\d+(?:\.\d+)?[a-zA-Z%]*)/, bI = /^(px|cm|vh|vw|em|rem|%|mm|in|pt|pc|ex|ch|vmin|vmax|Q)$/, wI = /(-?\d+(?:\.\d+)?)([a-zA-Z%]+)?/, xI = {
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  pt: 96 / 72,
  pc: 96 / 6,
  in: 96,
  Q: 96 / (2.54 * 40),
  px: 1
}, _I = [
  "cm",
  "mm",
  "pt",
  "pc",
  "in",
  "Q",
  "px"
];
function PI(e) {
  return _I.includes(e);
}
var dn = "NaN";
function OI(e, t) {
  return e * xI[t];
}
var vn = class mt {
  static parse(t) {
    var r, [, n, i] = (r = wI.exec(t)) !== null && r !== void 0 ? r : [];
    return n == null ? mt.NaN : new mt(parseFloat(n), i ?? "");
  }
  constructor(t, r) {
    this.num = t, this.unit = r, this.num = t, this.unit = r, _t(t) && (this.unit = ""), r !== "" && !bI.test(r) && (this.num = NaN, this.unit = ""), PI(r) && (this.num = OI(t, r), this.unit = "px");
  }
  add(t) {
    return this.unit !== t.unit ? new mt(NaN, "") : new mt(this.num + t.num, this.unit);
  }
  subtract(t) {
    return this.unit !== t.unit ? new mt(NaN, "") : new mt(this.num - t.num, this.unit);
  }
  multiply(t) {
    return this.unit !== "" && t.unit !== "" && this.unit !== t.unit ? new mt(NaN, "") : new mt(this.num * t.num, this.unit || t.unit);
  }
  divide(t) {
    return this.unit !== "" && t.unit !== "" && this.unit !== t.unit ? new mt(NaN, "") : new mt(this.num / t.num, this.unit || t.unit);
  }
  toString() {
    return "".concat(this.num).concat(this.unit);
  }
  isNaN() {
    return _t(this.num);
  }
};
U0 = vn;
mI(vn, "NaN", new U0(NaN, ""));
function q0(e) {
  if (e == null || e.includes(dn)) return dn;
  for (var t = e; t.includes("*") || t.includes("/"); ) {
    var r, [, n, i, a] = (r = lh.exec(t)) !== null && r !== void 0 ? r : [], o = vn.parse(n ?? ""), l = vn.parse(a ?? ""), u = i === "*" ? o.multiply(l) : o.divide(l);
    if (u.isNaN()) return dn;
    t = t.replace(lh, u.toString());
  }
  for (; t.includes("+") || /.-\d+(?:\.\d+)?/.test(t); ) {
    var s, [, c, f, d] = (s = uh.exec(t)) !== null && s !== void 0 ? s : [], h = vn.parse(c ?? ""), p = vn.parse(d ?? ""), y = f === "+" ? h.add(p) : h.subtract(p);
    if (y.isNaN()) return dn;
    t = t.replace(uh, y.toString());
  }
  return t;
}
var sh = /\(([^()]*)\)/;
function AI(e) {
  for (var t = e, r; (r = sh.exec(t)) != null; ) {
    var [, n] = r;
    t = t.replace(sh, q0(n));
  }
  return t;
}
function SI(e) {
  var t = e.replace(/\s+/g, "");
  return t = AI(t), t = q0(t), t;
}
function EI(e) {
  try {
    return SI(e);
  } catch {
    return dn;
  }
}
function Gl(e) {
  var t = EI(e.slice(5, -1));
  return t === dn ? "" : t;
}
var kI = [
  "x",
  "y",
  "lineHeight",
  "capHeight",
  "fill",
  "scaleToFit",
  "textAnchor",
  "verticalAnchor"
], jI = [
  "dx",
  "dy",
  "angle",
  "className",
  "breakAll"
];
function Hu() {
  return Hu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Hu.apply(null, arguments);
}
function ch(e, t) {
  if (e == null) return {};
  var r, n, i = CI(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function CI(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var H0 = /[ \f\n\r\t\v\u2028\u2029]+/, V0 = (e) => {
  var { children: t, breakAll: r, style: n } = e;
  try {
    var i = [];
    return ve(t) || (r ? i = t.toString().split("") : i = t.toString().split(H0)), {
      wordsWithComputedWidth: i.map((a) => ({
        word: a,
        width: oi(a, n).width
      })),
      spaceWidth: r ? 0 : oi(" ", n).width
    };
  } catch {
    return null;
  }
};
function Y0(e) {
  return e === "start" || e === "middle" || e === "end" || e === "inherit";
}
function II(e) {
  return ve(e) || typeof e == "string" || typeof e == "number" || typeof e == "boolean";
}
var G0 = (e, t, r, n) => e.reduce((i, a) => {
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
}, []), X0 = (e) => e.reduce((t, r) => t.width > r.width ? t : r), MI = "…", fh = (e, t, r, n, i, a, o, l) => {
  var u = V0({
    breakAll: r,
    style: n,
    children: e.slice(0, t) + MI
  });
  if (!u) return [!1, []];
  var s = G0(u.wordsWithComputedWidth, a, o, l);
  return [s.length > i || X0(s).width > Number(a), s];
}, TI = (e, t, r, n, i) => {
  var { maxLines: a, children: o, style: l, breakAll: u } = e, s = Z(a), c = String(o), f = G0(t, n, r, i);
  if (!s || i || !(f.length > a || X0(f).width > Number(n))) return f;
  for (var d = 0, h = c.length - 1, p = 0, y; d <= h && p <= c.length - 1; ) {
    var g = Math.floor((d + h) / 2), [m, x] = fh(c, g - 1, u, l, a, n, r, i), [_] = fh(c, g, u, l, a, n, r, i);
    if (!m && !_ && (d = g + 1), m && _ && (h = g - 1), !m && _) {
      y = x;
      break;
    }
    p++;
  }
  return y || f;
}, dh = (e) => [{
  words: ve(e) ? [] : e.toString().split(H0),
  width: void 0
}], DI = (e) => {
  var { width: t, scaleToFit: r, children: n, style: i, breakAll: a, maxLines: o } = e;
  if ((t || r) && !Cn.isSsr) {
    var l, u, s = V0({
      breakAll: a,
      children: n,
      style: i
    });
    if (s) {
      var { wordsWithComputedWidth: c, spaceWidth: f } = s;
      l = c, u = f;
    } else return dh(n);
    return TI({
      breakAll: a,
      children: n,
      maxLines: o,
      style: i
    }, l, u, t, !!r);
  }
  return dh(n);
}, Z0 = "#808080", NI = {
  angle: 0,
  breakAll: !1,
  capHeight: "0.71em",
  fill: Z0,
  lineHeight: "1em",
  scaleToFit: !1,
  textAnchor: "start",
  verticalAnchor: "end",
  x: 0,
  y: 0
}, zn = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var r = me(e, NI), { x: n, y: i, lineHeight: a, capHeight: o, fill: l, scaleToFit: u, textAnchor: s, verticalAnchor: c } = r, f = ch(r, kI), d = (0, v.useMemo)(() => DI({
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
  ]), { dx: h, dy: p, angle: y, className: g, breakAll: m } = f, x = ch(f, jI);
  if (!Dt(n) || !Dt(i) || d.length === 0) return null;
  var _ = Number(n) + (Z(h) ? h : 0), P = Number(i) + (Z(p) ? p : 0);
  if (!ie(_) || !ie(P)) return null;
  var A;
  switch (c) {
    case "start":
      A = Gl("calc(".concat(o, ")"));
      break;
    case "middle":
      A = Gl("calc(".concat((d.length - 1) / 2, " * -").concat(a, " + (").concat(o, " / 2))"));
      break;
    default:
      A = Gl("calc(".concat(d.length - 1, " * -").concat(a, ")"));
      break;
  }
  var O = [], j = d[0];
  if (u && j != null) {
    var M = j.width, { width: T } = f;
    O.push("scale(".concat(Z(T) && Z(M) ? T / M : 1, ")"));
  }
  return y && O.push("rotate(".concat(y, ", ").concat(_, ", ").concat(P, ")")), O.length && (x.transform = O.join(" ")), /* @__PURE__ */ v.createElement("text", Hu({}, Oe(x), {
    ref: t,
    x: _,
    y: P,
    className: ne("recharts-text", g),
    textAnchor: s,
    fill: l.includes("url") ? Z0 : l
  }), d.map((F, D) => {
    var L = F.words.join(m ? "" : " ");
    return /* @__PURE__ */ v.createElement("tspan", {
      x: _,
      dy: D === 0 ? A : a,
      key: "".concat(L, "-").concat(D)
    }, L);
  }));
});
zn.displayName = "Text";
function vh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function kt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? vh(Object(r), !0).forEach(function(n) {
      $I(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : vh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function $I(e, t, r) {
  return (t = LI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function LI(e) {
  var t = RI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function RI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var BI = (e) => {
  var { viewBox: t, position: r, offset: n = 0, parentViewBox: i, clamp: a } = e, { x: o, y: l, height: u, upperWidth: s, lowerWidth: c } = Ts(t), f = o, d = o + (s - c) / 2, h = (f + d) / 2, p = (s + c) / 2, y = f + s / 2, g = u >= 0 ? 1 : -1, m = g * n, x = g > 0 ? "end" : "start", _ = g > 0 ? "start" : "end", P = s >= 0 ? 1 : -1, A = P * n, O = P > 0 ? "end" : "start", j = P > 0 ? "start" : "end", M = i;
  if (r === "top") {
    var T = {
      x: f + s / 2,
      y: l - m,
      horizontalAnchor: "middle",
      verticalAnchor: x
    };
    return a && M && (T.height = Math.max(l - M.y, 0), T.width = s), T;
  }
  if (r === "bottom") {
    var F = {
      x: d + c / 2,
      y: l + u + m,
      horizontalAnchor: "middle",
      verticalAnchor: _
    };
    return a && M && (F.height = Math.max(M.y + M.height - (l + u), 0), F.width = c), F;
  }
  if (r === "left") {
    var D = {
      x: h - A,
      y: l + u / 2,
      horizontalAnchor: O,
      verticalAnchor: "middle"
    };
    return a && M && (D.width = Math.max(D.x - M.x, 0), D.height = u), D;
  }
  if (r === "right") {
    var L = {
      x: h + p + A,
      y: l + u / 2,
      horizontalAnchor: j,
      verticalAnchor: "middle"
    };
    return a && M && (L.width = Math.max(M.x + M.width - L.x, 0), L.height = u), L;
  }
  var $ = a && M ? {
    width: p,
    height: u
  } : {};
  return r === "insideLeft" ? kt({
    x: h + A,
    y: l + u / 2,
    horizontalAnchor: j,
    verticalAnchor: "middle"
  }, $) : r === "insideRight" ? kt({
    x: h + p - A,
    y: l + u / 2,
    horizontalAnchor: O,
    verticalAnchor: "middle"
  }, $) : r === "insideTop" ? kt({
    x: f + s / 2,
    y: l + m,
    horizontalAnchor: "middle",
    verticalAnchor: _
  }, $) : r === "insideBottom" ? kt({
    x: d + c / 2,
    y: l + u - m,
    horizontalAnchor: "middle",
    verticalAnchor: x
  }, $) : r === "insideTopLeft" ? kt({
    x: f + A,
    y: l + m,
    horizontalAnchor: j,
    verticalAnchor: _
  }, $) : r === "insideTopRight" ? kt({
    x: f + s - A,
    y: l + m,
    horizontalAnchor: O,
    verticalAnchor: _
  }, $) : r === "insideBottomLeft" ? kt({
    x: d + A,
    y: l + u - m,
    horizontalAnchor: j,
    verticalAnchor: x
  }, $) : r === "insideBottomRight" ? kt({
    x: d + c - A,
    y: l + u - m,
    horizontalAnchor: O,
    verticalAnchor: x
  }, $) : r && typeof r == "object" && (Z(r.x) || zr(r.x)) && (Z(r.y) || zr(r.y)) ? kt({
    x: o + Ue(r.x, p),
    y: l + Ue(r.y, u),
    horizontalAnchor: "end",
    verticalAnchor: "end"
  }, $) : kt({
    x: y,
    y: l + u / 2,
    horizontalAnchor: "middle",
    verticalAnchor: "middle"
  }, $);
}, zI = ["labelRef"], FI = ["content"];
function hh(e, t) {
  if (e == null) return {};
  var r, n, i = KI(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function KI(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function ph(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function ii(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ph(Object(r), !0).forEach(function(n) {
      WI(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ph(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function WI(e, t, r) {
  return (t = UI(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function UI(e) {
  var t = qI(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function qI(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Ht() {
  return Ht = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Ht.apply(null, arguments);
}
var Q0 = /* @__PURE__ */ (0, v.createContext)(null), HI = (e) => {
  var { x: t, y: r, upperWidth: n, lowerWidth: i, width: a, height: o, children: l } = e, u = (0, v.useMemo)(() => ({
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
  return /* @__PURE__ */ v.createElement(Q0.Provider, { value: u }, l);
}, J0 = () => {
  var e = (0, v.useContext)(Q0), t = Vo();
  return e || (t ? Ts(t) : void 0);
}, eb = /* @__PURE__ */ (0, v.createContext)(null), VI = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, startAngle: a, endAngle: o, clockWise: l, children: u } = e, s = (0, v.useMemo)(() => ({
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
  return /* @__PURE__ */ v.createElement(eb.Provider, { value: s }, u);
}, tb = () => {
  var e = (0, v.useContext)(eb), t = G(Dn);
  return e || t;
}, YI = (e) => {
  var { value: t, formatter: r } = e, n = ve(e.children) ? t : e.children;
  return typeof r == "function" ? r(n) : n;
}, zc = (e) => e != null && typeof e == "function", GI = (e, t) => Ne(t - e) * Math.min(Math.abs(t - e), 360), XI = (e, t, r, n, i) => {
  var { offset: a, className: o } = e, { cx: l, cy: u, innerRadius: s, outerRadius: c, startAngle: f, endAngle: d, clockWise: h } = i, p = (s + c) / 2, y = GI(f, d), g = y >= 0 ? 1 : -1, m, x;
  switch (t) {
    case "insideStart":
      m = f + g * a, x = h;
      break;
    case "insideEnd":
      m = d - g * a, x = !h;
      break;
    case "end":
      m = d + g * a, x = h;
      break;
    default:
      throw new Error("Unsupported position ".concat(t));
  }
  x = y <= 0 ? x : !x;
  var _ = ce(l, u, p, m), P = ce(l, u, p, m + (x ? 1 : -1) * 359), A = "M".concat(_.x, ",").concat(_.y, `
    A`).concat(p, ",").concat(p, ",0,1,").concat(x ? 0 : 1, `,
    `).concat(P.x, ",").concat(P.y), O = ve(e.id) ? ui("recharts-radial-line-") : e.id;
  return /* @__PURE__ */ v.createElement("text", Ht({}, n, {
    dominantBaseline: "central",
    className: ne("recharts-radial-bar-label", o)
  }), /* @__PURE__ */ v.createElement("defs", null, /* @__PURE__ */ v.createElement("path", {
    id: O,
    d: A
  })), /* @__PURE__ */ v.createElement("textPath", { xlinkHref: "#".concat(O) }, r));
}, ZI = (e, t, r) => {
  var { cx: n, cy: i, innerRadius: a, outerRadius: o, startAngle: l, endAngle: u } = e, s = (l + u) / 2;
  if (r === "outside") {
    var { x: c, y: f } = ce(n, i, o + t, s);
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
  var { x: d, y: h } = ce(n, i, (a + o) / 2, s);
  return {
    x: d,
    y: h,
    textAnchor: "middle",
    verticalAnchor: "middle"
  };
}, xa = (e) => e != null && "cx" in e && Z(e.cx), QI = {
  angle: 0,
  offset: 5,
  zIndex: ge.label,
  position: "middle",
  textBreakAll: !1
};
function JI(e) {
  if (!xa(e)) return e;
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
function cr(e) {
  var t = me(e, QI), { viewBox: r, parentViewBox: n, position: i, value: a, children: o, content: l, className: u = "", textBreakAll: s, labelRef: c } = t, f = tb(), d = J0(), h = i === "center" ? d : f ?? d, p, y, g;
  r == null ? p = h : xa(r) ? p = r : p = Ts(r);
  var m = JI(p);
  if (!p || ve(a) && ve(o) && !/* @__PURE__ */ (0, v.isValidElement)(l) && typeof l != "function") return null;
  var x = ii(ii({}, t), {}, { viewBox: p });
  if (/* @__PURE__ */ (0, v.isValidElement)(l)) {
    var { labelRef: _ } = x;
    return /* @__PURE__ */ (0, v.cloneElement)(l, hh(x, zI));
  }
  if (typeof l == "function") {
    var { content: P } = x;
    if (y = /* @__PURE__ */ (0, v.createElement)(l, hh(x, FI)), /* @__PURE__ */ (0, v.isValidElement)(y)) return y;
  } else y = YI(t);
  var A = Oe(t);
  if (xa(p)) {
    if (i === "insideStart" || i === "insideEnd" || i === "end") return XI(t, i, y, A, p);
    g = ZI(p, t.offset, t.position);
  } else {
    if (!m) return null;
    var O = BI({
      viewBox: m,
      position: i,
      offset: t.offset,
      parentViewBox: xa(n) ? void 0 : n,
      clamp: !0
    });
    g = ii(ii({
      x: O.x,
      y: O.y,
      textAnchor: O.horizontalAnchor,
      verticalAnchor: O.verticalAnchor
    }, O.width !== void 0 ? { width: O.width } : {}), O.height !== void 0 ? { height: O.height } : {});
  }
  return /* @__PURE__ */ v.createElement(Te, { zIndex: t.zIndex }, /* @__PURE__ */ v.createElement(zn, Ht({
    ref: c,
    className: ne("recharts-label", u)
  }, A, g, {
    textAnchor: Y0(A.textAnchor) ? A.textAnchor : g.textAnchor,
    breakAll: s
  }), y));
}
cr.displayName = "Label";
var rb = (e, t, r) => {
  if (!e) return null;
  var n = {
    viewBox: t,
    labelRef: r
  };
  return e === !0 ? /* @__PURE__ */ v.createElement(cr, Ht({ key: "label-implicit" }, n)) : Dt(e) ? /* @__PURE__ */ v.createElement(cr, Ht({
    key: "label-implicit",
    value: e
  }, n)) : /* @__PURE__ */ (0, v.isValidElement)(e) ? e.type === cr ? /* @__PURE__ */ (0, v.cloneElement)(e, ii({ key: "label-implicit" }, n)) : /* @__PURE__ */ v.createElement(cr, Ht({
    key: "label-implicit",
    content: e
  }, n)) : zc(e) ? /* @__PURE__ */ v.createElement(cr, Ht({
    key: "label-implicit",
    content: e
  }, n)) : e && typeof e == "object" ? /* @__PURE__ */ v.createElement(cr, Ht({}, e, { key: "label-implicit" }, n)) : null;
};
function eM(e) {
  var { label: t, labelRef: r } = e;
  return rb(t, J0(), r) || null;
}
function tM(e) {
  var { label: t } = e;
  return rb(t, tb()) || null;
}
var rM = ["valueAccessor"], nM = [
  "dataKey",
  "clockWise",
  "id",
  "textBreakAll",
  "zIndex"
];
function vo() {
  return vo = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, vo.apply(null, arguments);
}
function mh(e, t) {
  if (e == null) return {};
  var r, n, i = iM(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function iM(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var aM = (e) => {
  var t = Array.isArray(e.value) ? e.value[e.value.length - 1] : e.value;
  if (II(t)) return t;
}, nb = /* @__PURE__ */ (0, v.createContext)(void 0), gl = nb.Provider, ib = /* @__PURE__ */ (0, v.createContext)(void 0), oM = ib.Provider;
function lM() {
  return (0, v.useContext)(nb);
}
function uM() {
  return (0, v.useContext)(ib);
}
function _a(e) {
  var { valueAccessor: t = aM } = e, r = mh(e, rM), { dataKey: n, clockWise: i, id: a, textBreakAll: o, zIndex: l } = r, u = mh(r, nM), s = lM(), c = uM(), f = s || c;
  return !f || !f.length ? null : /* @__PURE__ */ v.createElement(Te, { zIndex: l ?? ge.label }, /* @__PURE__ */ v.createElement(fe, { className: "recharts-label-list" }, f.map((d, h) => {
    var p, y = ve(n) ? t(d, h) : ue(d.payload, n), g = ve(a) ? {} : { id: "".concat(a, "-").concat(h) };
    return /* @__PURE__ */ v.createElement(cr, vo({ key: "label-".concat(h) }, Oe(d), u, g, {
      fill: (p = r.fill) !== null && p !== void 0 ? p : d.fill,
      parentViewBox: d.parentViewBox,
      value: y,
      textBreakAll: o,
      viewBox: d.viewBox,
      index: h,
      zIndex: 0
    }));
  })));
}
_a.displayName = "LabelList";
function qi(e) {
  var { label: t } = e;
  return t ? t === !0 ? /* @__PURE__ */ v.createElement(_a, { key: "labelList-implicit" }) : /* @__PURE__ */ v.isValidElement(t) || zc(t) ? /* @__PURE__ */ v.createElement(_a, {
    key: "labelList-implicit",
    content: t
  }) : typeof t == "object" ? /* @__PURE__ */ v.createElement(_a, vo({ key: "labelList-implicit" }, t, { type: String(t.type) })) : null : null;
}
var sM = [
  "points",
  "className",
  "baseLinePoints",
  "connectNulls"
], yh;
function hn() {
  return hn = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, hn.apply(null, arguments);
}
function cM(e, t) {
  if (e == null) return {};
  var r, n, i = fM(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function fM(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function dM(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var gh = (e) => e != null && e.x === +e.x && e.y === +e.y, vM = function() {
  var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], r = [[]];
  t.forEach((o) => {
    var l = r[r.length - 1];
    gh(o) ? l && l.push(o) : l && l.length > 0 && r.push([]);
  });
  var n = t[0], i = r[r.length - 1];
  gh(n) && i && i.push(n);
  var a = r[r.length - 1];
  return a && a.length <= 0 && (r = r.slice(0, -1)), r;
}, li = (e, t) => {
  var r = vM(e);
  t && (r = [r.reduce((i, a) => [...i, ...a], [])]);
  var n = r.map((i) => i.reduce((a, o, l) => xe(yh || (yh = dM([
    "",
    "",
    "",
    ",",
    ""
  ])), a, l === 0 ? "M" : "L", o.x, o.y), "")).join("");
  return r.length === 1 ? "".concat(n, "Z") : n;
}, hM = (e, t, r) => {
  var n = li(e, r);
  return "".concat(n.slice(-1) === "Z" ? n.slice(0, -1) : n, "L").concat(li(Array.from(t).reverse(), r).slice(1));
}, ab = (e) => {
  var { points: t, className: r, baseLinePoints: n, connectNulls: i } = e, a = cM(e, sM);
  if (!t || !t.length) return null;
  var o = ne("recharts-polygon", r);
  if (n && n.length) {
    var l = a.stroke && a.stroke !== "none", u = hM(t, n, i);
    return /* @__PURE__ */ v.createElement("g", { className: o }, /* @__PURE__ */ v.createElement("path", hn({}, Oe(a), {
      fill: u.slice(-1) === "Z" ? a.fill : "none",
      stroke: "none",
      d: u
    })), l ? /* @__PURE__ */ v.createElement("path", hn({}, Oe(a), {
      fill: "none",
      d: li(t, i)
    })) : null, l ? /* @__PURE__ */ v.createElement("path", hn({}, Oe(a), {
      fill: "none",
      d: li(n, i)
    })) : null);
  }
  var s = li(t, i);
  return /* @__PURE__ */ v.createElement("path", hn({}, Oe(a), {
    fill: s.slice(-1) === "Z" ? a.fill : "none",
    className: o,
    d: s
  }));
};
function Vu() {
  return Vu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Vu.apply(null, arguments);
}
var Fc = (e) => {
  var { cx: t, cy: r, r: n, className: i } = e, a = ne("recharts-dot", i);
  return Z(t) && Z(r) && Z(n) ? /* @__PURE__ */ v.createElement("circle", Vu({}, he(e), xs(e), {
    className: a,
    cx: t,
    cy: r,
    r: n
  })) : null;
}, Kc = (e) => e.graphicalItems.polarItems, pM = I([pe, Ti], vc), bl = I([
  Kc,
  Pe,
  pM
], hc), mM = I([bl], pc), wl = I([mM, In], mc), ob = I([
  wl,
  Pe,
  bl
], Ug), PF = I([
  wl,
  Pe,
  bl
], (e, t, r) => r.length > 0 ? e.flatMap((n) => r.flatMap((i) => {
  var a;
  return {
    value: ue(n, (a = t.dataKey) !== null && a !== void 0 ? a : i.dataKey),
    errorDomain: []
  };
})).filter(Boolean) : t?.dataKey != null ? e.map((n) => ({
  value: ue(n, t.dataKey),
  errorDomain: []
})) : e.map((n) => ({
  value: n,
  errorDomain: []
}))), bh = () => {
}, yM = I([
  Pe,
  bc,
  wc,
  bh,
  I([
    wl,
    Pe,
    bl,
    vl,
    pe,
    nS
  ], xc),
  bh,
  ae,
  pe
], _c), lb = I([
  Pe,
  ae,
  wl,
  ob,
  Ii,
  pe,
  yM
], Pc), ub = I([
  lb,
  en,
  Ft
], Ac), gM = I([
  Pe,
  lb,
  ub,
  pe
], Ec), bM = I([Ft, gM], Wy), Wc = (e, t, r) => {
  switch (t) {
    case "angleAxis":
      return Tn(e, r);
    case "radiusAxis":
      return Mi(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, Uc = (e, t, r) => {
  switch (t) {
    case "angleAxis":
      return yS(e, r);
    case "radiusAxis":
      return gS(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, wM = I([
  Wc,
  Ft,
  bM,
  Uc
], dl), Fn = I([wM], nl), sb = I([
  ae,
  ob,
  en,
  pe
], jc), Kn = I([
  ae,
  Wc,
  Ft,
  Fn,
  ub,
  Uc,
  Fi,
  sb,
  pe
], u0), xM = I([Kn], (e) => {
  if (e) {
    var t = /* @__PURE__ */ new Map();
    return e.forEach((r) => {
      var n = (r.coordinate + 360) % 360;
      t.has(n) || t.set(n, r);
    }), Array.from(t.values());
  }
}), OF = I([
  ae,
  Wc,
  Fn,
  Uc,
  Fi,
  sb,
  pe
], c0), _M = (e, t) => Kn(e, "angleAxis", t, !1), PM = I([_M], (e) => {
  if (e)
    return e.map((t) => t.coordinate);
}), OM = (e, t) => Kn(e, "radiusAxis", t, !1), AM = I([OM], (e) => {
  if (e)
    return e.map((t) => t.coordinate);
}), SM = [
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
function EM(e, t) {
  if (e == null) return {};
  var r, n, i = kM(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function kM(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function wt() {
  return wt = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, wt.apply(null, arguments);
}
function wh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function xl(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? wh(Object(r), !0).forEach(function(n) {
      jM(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : wh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function jM(e, t, r) {
  return (t = CM(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function CM(e) {
  var t = IM(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function IM(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var MM = (e, t, r, n) => {
  var i = "";
  return n.forEach((a, o) => {
    var l = ce(t, r, e, a);
    o ? i += "L ".concat(l.x, ",").concat(l.y) : i += "M ".concat(l.x, ",").concat(l.y);
  }), i += "Z", i;
}, TM = (e) => {
  var { cx: t, cy: r, innerRadius: n, outerRadius: i, polarAngles: a, radialLines: o } = e;
  if (!a || !a.length || !o) return null;
  var l = xl({}, he(e));
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-polar-grid-angle" }, a.map((u) => {
    var s = ce(t, r, n, u), c = ce(t, r, i, u);
    return /* @__PURE__ */ v.createElement("line", wt({ key: "line-".concat(u) }, l, {
      x1: s.x,
      y1: s.y,
      x2: c.x,
      y2: c.y
    }));
  }));
}, xh = (e) => {
  var { cx: t, cy: r, radius: n } = e, i = xl({}, he(e));
  return /* @__PURE__ */ v.createElement("circle", wt({}, i, {
    className: ne("recharts-polar-grid-concentric-circle", e.className),
    cx: t,
    cy: r,
    r: n
  }));
}, _h = (e) => {
  var { radius: t } = e, r = xl({}, he(e));
  return /* @__PURE__ */ v.createElement("path", wt({}, r, {
    className: ne("recharts-polar-grid-concentric-polygon", e.className),
    d: MM(t, e.cx, e.cy, e.polarAngles)
  }));
}, DM = (e) => {
  var { polarRadius: t, gridType: r } = e;
  if (!t || !t.length) return null;
  var n = Math.max(...t), i = e.fill && e.fill !== "none";
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-polar-grid-concentric" }, i && r === "circle" && /* @__PURE__ */ v.createElement(xh, wt({}, e, { radius: n })), i && r !== "circle" && /* @__PURE__ */ v.createElement(_h, wt({}, e, { radius: n })), t.map((a, o) => {
    var l = o;
    return r === "circle" ? /* @__PURE__ */ v.createElement(xh, wt({ key: l }, e, {
      fill: "none",
      radius: a
    })) : /* @__PURE__ */ v.createElement(_h, wt({ key: l }, e, {
      fill: "none",
      radius: a
    }));
  }));
}, NM = {
  angleAxisId: 0,
  radiusAxisId: 0,
  gridType: "polygon",
  radialLines: !0,
  zIndex: ge.grid,
  stroke: "#ccc",
  strokeWidth: 1,
  fill: "none"
}, $M = (e) => {
  var t, r, n, i, a, o, l, u, s = me(e, NM), { gridType: c, radialLines: f, angleAxisId: d, radiusAxisId: h, cx: p, cy: y, innerRadius: g, outerRadius: m, polarAngles: x, polarRadius: _, zIndex: P } = s, A = EM(s, SM), O = G(Dn), j = G(($) => PM($, d)), M = G(($) => AM($, h)), T = Array.isArray(x) ? x : j, F = Array.isArray(_) ? _ : M;
  if (T == null || F == null) return null;
  var D = xl({
    cx: (t = (r = O?.cx) !== null && r !== void 0 ? r : p) !== null && t !== void 0 ? t : 0,
    cy: (n = (i = O?.cy) !== null && i !== void 0 ? i : y) !== null && n !== void 0 ? n : 0,
    innerRadius: (a = (o = O?.innerRadius) !== null && o !== void 0 ? o : g) !== null && a !== void 0 ? a : 0,
    outerRadius: (l = (u = O?.outerRadius) !== null && u !== void 0 ? u : m) !== null && l !== void 0 ? l : 0,
    polarAngles: T,
    polarRadius: F,
    zIndex: P
  }, A), { outerRadius: L } = D;
  return L <= 0 ? null : /* @__PURE__ */ v.createElement(Te, { zIndex: D.zIndex }, /* @__PURE__ */ v.createElement("g", { className: "recharts-polar-grid" }, /* @__PURE__ */ v.createElement(DM, wt({
    gridType: c,
    radialLines: f
  }, D, {
    polarAngles: T,
    polarRadius: F
  })), /* @__PURE__ */ v.createElement(TM, wt({
    gridType: c,
    radialLines: f
  }, D, {
    polarAngles: T,
    polarRadius: F
  }))));
};
$M.displayName = "PolarGrid";
var LM = /* @__PURE__ */ J(((e) => {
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
})), RM = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = LM(), r = Mo(), n = Ps();
  function i(a, o) {
    if (a != null)
      return t.maxBy(Array.from(a), n.iteratee(o ?? r.identity));
  }
  e.maxBy = i;
})), BM = /* @__PURE__ */ J(((e, t) => {
  t.exports = RM().maxBy;
})), zM = /* @__PURE__ */ J(((e) => {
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
})), FM = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = zM(), r = Mo(), n = Ps();
  function i(a, o) {
    if (a != null)
      return t.minBy(Array.from(a), n.iteratee(o ?? r.identity));
  }
  e.minBy = i;
})), KM = /* @__PURE__ */ J(((e, t) => {
  t.exports = FM().minBy;
})), WM = /* @__PURE__ */ nt(BM()), UM = /* @__PURE__ */ nt(KM()), cb = qe({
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
}), { addRadiusAxis: qM, removeRadiusAxis: HM, addAngleAxis: VM, removeAngleAxis: YM } = cb.actions, GM = cb.reducer;
function _l(e) {
  return e && typeof e == "object" && "className" in e && typeof e.className == "string" ? e.className : "";
}
var XM = ["type"], ZM = [
  "cx",
  "cy",
  "angle",
  "axisLine"
], QM = [
  "angle",
  "tickFormatter",
  "stroke",
  "tick"
];
function xi() {
  return xi = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, xi.apply(null, arguments);
}
function Ph(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function xt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Ph(Object(r), !0).forEach(function(n) {
      JM(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Ph(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function JM(e, t, r) {
  return (t = eT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function eT(e) {
  var t = tT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function tT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function qc(e, t) {
  if (e == null) return {};
  var r, n, i = rT(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function rT(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var nT = "radiusAxis";
function iT(e) {
  var t = de(), r = iy(), n = (0, v.useMemo)(() => {
    var { type: i } = e, a = qc(e, XM), o = Mn(r, "radiusAxis", i);
    if (o != null)
      return xt(xt({}, a), {}, { type: o });
  }, [e, r]);
  return (0, v.useEffect)(() => n == null ? Ot : (t(qM(n)), () => {
    t(HM(n));
  }), [t, n]), null;
}
var aT = (e, t, r, n) => {
  var { coordinate: i } = e;
  return ce(r, n, i, t);
}, oT = (e) => {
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
}, lT = (e, t, r, n) => {
  var i = (0, WM.default)(n, (o) => o.coordinate || 0), a = (0, UM.default)(n, (o) => o.coordinate || 0);
  return {
    cx: t,
    cy: r,
    startAngle: e,
    endAngle: e,
    innerRadius: a?.coordinate || 0,
    outerRadius: i?.coordinate || 0,
    clockWise: !1
  };
}, uT = (e, t) => {
  var { cx: r, cy: n, angle: i, axisLine: a } = e, o = qc(e, ZM), l = t.reduce((f, d) => [Math.min(f[0], d.coordinate), Math.max(f[1], d.coordinate)], [1 / 0, -1 / 0]), u = ce(r, n, l[0], i), s = ce(r, n, l[1], i), c = xt(xt(xt({}, he(o)), {}, { fill: "none" }, he(a)), {}, {
    x1: u.x,
    y1: u.y,
    x2: s.x,
    y2: s.y
  });
  return /* @__PURE__ */ v.createElement("line", xi({ className: "recharts-polar-radius-axis-line" }, c));
}, sT = (e, t, r) => {
  var n;
  return /* @__PURE__ */ v.isValidElement(e) ? n = /* @__PURE__ */ v.cloneElement(e, t) : typeof e == "function" ? n = e(t) : n = /* @__PURE__ */ v.createElement(zn, xi({}, t, { className: "recharts-polar-radius-axis-tick-value" }), r), n;
}, cT = (e, t) => {
  var { angle: r, tickFormatter: n, stroke: i, tick: a } = e, o = qc(e, QM), l = oT(e.orientation), u = he(o), s = Zt(a), c = t.map((f, d) => {
    var h = aT(f, e.angle, e.cx, e.cy), p = xt(xt(xt(xt({
      textAnchor: l,
      transform: "rotate(".concat(90 - r, ", ").concat(h.x, ", ").concat(h.y, ")")
    }, u), {}, {
      stroke: "none",
      fill: i
    }, s), {}, { index: d }, h), {}, { payload: f });
    return /* @__PURE__ */ v.createElement(fe, xi({
      className: ne("recharts-polar-radius-axis-tick", _l(a)),
      key: "tick-".concat(f.coordinate)
    }, Vr(e, f, d)), sT(a, p, n ? n(f.value, d) : f.value));
  });
  return /* @__PURE__ */ v.createElement(fe, { className: "recharts-polar-radius-axis-ticks" }, c);
}, fT = (e) => {
  var { radiusAxisId: t } = e, r = G(Dn), n = G((u) => Fn(u, "radiusAxis", t)), i = G((u) => Kn(u, "radiusAxis", t, !1));
  if (r == null || !i || !i.length || n == null) return null;
  var a = xt(xt({}, e), {}, { scale: n }, r), { tick: o, axisLine: l } = a;
  return /* @__PURE__ */ v.createElement(Te, { zIndex: a.zIndex }, /* @__PURE__ */ v.createElement(fe, { className: ne("recharts-polar-radius-axis", nT, a.className) }, l && uT(a, i), o && cT(a, i), /* @__PURE__ */ v.createElement(VI, lT(a.angle, a.cx, a.cy, i), /* @__PURE__ */ v.createElement(tM, { label: a.label }), a.children)));
};
function dT(e) {
  var t, r = me(e, pt);
  return /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(iT, {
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
  }), /* @__PURE__ */ v.createElement(fT, r));
}
dT.displayName = "PolarRadiusAxis";
var vT = ["children", "type"], hT = ["ref"];
function qr() {
  return qr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, qr.apply(null, arguments);
}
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
function ut(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Oh(Object(r), !0).forEach(function(n) {
      pT(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Oh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function pT(e, t, r) {
  return (t = mT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function mT(e) {
  var t = yT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function yT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function fb(e, t) {
  if (e == null) return {};
  var r, n, i = gT(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function gT(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var Ah = 1e-5, bT = Math.cos(Ya(45)), wT = "angleAxis";
function xT(e) {
  var t = de(), r = iy(), n = (0, v.useMemo)(() => {
    var { children: a, type: o } = e, l = fb(e, vT), u = Mn(r, "angleAxis", o);
    if (u != null)
      return ut(ut({}, l), {}, { type: u });
  }, [e, r]), i = n === G((a) => Tn(a, n?.id));
  return (0, v.useEffect)(() => n == null ? Ot : (t(VM(n)), () => {
    t(YM(n));
  }), [t, n]), i ? e.children : null;
}
var _T = (e, t) => {
  var { cx: r, cy: n, radius: i, orientation: a, tickSize: o } = t, l = o || 8, u = ce(r, n, i, e.coordinate), s = ce(r, n, i + (a === "inner" ? -1 : 1) * l, e.coordinate);
  return {
    x1: u.x,
    y1: u.y,
    x2: s.x,
    y2: s.y
  };
}, PT = (e, t) => {
  var r = Math.cos(Ya(-e.coordinate));
  return r > Ah ? t === "outer" ? "start" : "end" : r < -Ah ? t === "outer" ? "end" : "start" : "middle";
}, OT = (e) => {
  var t = Math.cos(Ya(-e.coordinate)), r = Math.sin(Ya(-e.coordinate));
  return Math.abs(t) <= bT ? r > 0 ? "start" : "end" : "middle";
}, AT = (e) => {
  var { cx: t, cy: r, radius: n, axisLineType: i, axisLine: a, ticks: o } = e;
  if (!a) return null;
  var l = ut(ut({}, he(e)), {}, { fill: "none" }, he(a));
  if (i === "circle") return /* @__PURE__ */ v.createElement(Fc, qr({ className: "recharts-polar-angle-axis-line" }, l, {
    cx: t,
    cy: r,
    r: n
  }));
  var u = o.map((s) => ce(t, r, n, s.coordinate));
  return /* @__PURE__ */ v.createElement(ab, qr({ className: "recharts-polar-angle-axis-line" }, l, { points: u }));
}, ST = (e) => {
  var { tick: t, tickProps: r, value: n } = e;
  return t ? /* @__PURE__ */ v.isValidElement(t) ? /* @__PURE__ */ v.cloneElement(t, r) : typeof t == "function" ? t(r) : /* @__PURE__ */ v.createElement(zn, qr({}, r, { className: "recharts-polar-angle-axis-tick-value" }), n) : null;
}, ET = (e) => {
  var { tick: t, tickLine: r, tickFormatter: n, stroke: i, ticks: a } = e, o = he(e), { ref: l } = o, u = fb(o, hT), s = Zt(t), c = ut(ut({}, u), {}, { fill: "none" }, he(r)), f = a.map((d, h) => {
    var p = _T(d, e), y = PT(d, e.orientation), g = OT(d), m = ut(ut(ut({}, u), {}, {
      textAnchor: y,
      verticalAnchor: g,
      stroke: "none",
      fill: i
    }, s), {}, {
      index: h,
      payload: d,
      x: p.x2,
      y: p.y2
    });
    return /* @__PURE__ */ v.createElement(fe, qr({
      className: ne("recharts-polar-angle-axis-tick", _l(t)),
      key: "tick-".concat(d.coordinate)
    }, Vr(e, d, h)), r && /* @__PURE__ */ v.createElement("line", qr({ className: "recharts-polar-angle-axis-tick-line" }, c, p)), /* @__PURE__ */ v.createElement(ST, {
      tick: t,
      tickProps: m,
      value: n ? n(d.value, h) : d.value
    }));
  });
  return /* @__PURE__ */ v.createElement(fe, { className: "recharts-polar-angle-axis-ticks" }, f);
}, kT = (e) => {
  var { angleAxisId: t } = e, r = G(Dn), n = G((l) => Fn(l, "angleAxis", t)), i = Se(), a = G((l) => xM(l, "angleAxis", t, i));
  if (r == null || !a || !a.length || n == null) return null;
  var o = ut(ut(ut({}, e), {}, { scale: n }, r), {}, {
    radius: r.outerRadius,
    ticks: a
  });
  return /* @__PURE__ */ v.createElement(Te, { zIndex: o.zIndex }, /* @__PURE__ */ v.createElement(fe, { className: ne("recharts-polar-angle-axis", wT, o.className) }, /* @__PURE__ */ v.createElement(AT, o), /* @__PURE__ */ v.createElement(ET, o)));
};
function jT(e) {
  var t, r = me(e, sr);
  return /* @__PURE__ */ v.createElement(xT, {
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
  }, /* @__PURE__ */ v.createElement(kT, r));
}
jT.displayName = "PolarAngleAxis";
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
function Eh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Sh(Object(r), !0).forEach(function(n) {
      CT(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Sh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function CT(e, t, r) {
  return (t = IT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function IT(e) {
  var t = MT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function MT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var TT = (e, t) => t, Hc = I([Kc, TT], (e, t) => e.filter((r) => r.type === "pie").find((r) => r.id === t)), DT = [], Vc = (e, t, r) => r?.length === 0 ? DT : r, db = I([
  In,
  Hc,
  Vc
], (e, t, r) => {
  var { chartData: n } = e;
  if (t != null) {
    var i;
    if (t?.data != null && t.data.length > 0 ? i = t.data : i = n, (!i || !i.length) && r != null && (i = r.map((a) => Eh(Eh({}, t.presentationProps), a.props))), i != null)
      return i;
  }
}), NT = I([
  db,
  Hc,
  Vc
], (e, t, r) => {
  if (!(e == null || t == null))
    return e.map((n, i) => {
      var a, o = ue(n, t.nameKey, t.name), l;
      return r != null && (a = r[i]) !== null && a !== void 0 && (a = a.props) !== null && a !== void 0 && a.fill ? l = r[i].props.fill : typeof n == "object" && n != null && "fill" in n ? l = n.fill : l = t.fill, {
        value: zt(o, t.dataKey),
        color: l,
        payload: n,
        type: t.legendType
      };
    });
}), $T = I([
  db,
  Hc,
  Vc,
  Ce
], (e, t, r, n) => {
  if (!(t == null || e == null))
    return $D({
      offset: n,
      pieSettings: t,
      displayedData: e,
      cells: r
    });
}), LT = /* @__PURE__ */ J(((e) => {
  var t = /* @__PURE__ */ Symbol.for("react.element"), r = /* @__PURE__ */ Symbol.for("react.portal"), n = /* @__PURE__ */ Symbol.for("react.fragment"), i = /* @__PURE__ */ Symbol.for("react.strict_mode"), a = /* @__PURE__ */ Symbol.for("react.profiler"), o = /* @__PURE__ */ Symbol.for("react.provider"), l = /* @__PURE__ */ Symbol.for("react.context"), u = /* @__PURE__ */ Symbol.for("react.server_context"), s = /* @__PURE__ */ Symbol.for("react.forward_ref"), c = /* @__PURE__ */ Symbol.for("react.suspense"), f = /* @__PURE__ */ Symbol.for("react.suspense_list"), d = /* @__PURE__ */ Symbol.for("react.memo"), h = /* @__PURE__ */ Symbol.for("react.lazy"), p = /* @__PURE__ */ Symbol.for("react.offscreen"), y = /* @__PURE__ */ Symbol.for("react.module.reference");
  function g(m) {
    if (typeof m == "object" && m !== null) {
      var x = m.$$typeof;
      switch (x) {
        case t:
          switch (m = m.type, m) {
            case n:
            case a:
            case i:
            case c:
            case f:
              return m;
            default:
              switch (m = m && m.$$typeof, m) {
                case u:
                case l:
                case s:
                case h:
                case d:
                case o:
                  return m;
                default:
                  return x;
              }
          }
        case r:
          return x;
      }
    }
  }
  e.isFragment = function(m) {
    return g(m) === n;
  };
})), RT = /* @__PURE__ */ J(((e, t) => {
  t.exports = LT();
})), BT = RT(), kh = (e) => typeof e == "string" ? e : e ? e.displayName || e.name || "Component" : "", jh = null, Xl = null, vb = (e) => {
  if (e === jh && Array.isArray(Xl)) return Xl;
  var t = [];
  return v.Children.forEach(e, (r) => {
    ve(r) || ((0, BT.isFragment)(r) ? t = t.concat(vb(r.props.children)) : t.push(r));
  }), Xl = t, jh = e, t;
};
function Yc(e, t) {
  var r = [], n = [];
  return Array.isArray(t) ? n = t.map((i) => kh(i)) : n = [kh(t)], vb(e).forEach((i) => {
    var a = (0, Br.default)(i, "type.displayName") || (0, Br.default)(i, "type.name");
    a && n.indexOf(a) !== -1 && r.push(i);
  }), r;
}
var Gc = (e) => e && typeof e == "object" && "clipDot" in e ? !!e.clipDot : !0, zT = /* @__PURE__ */ J(((e) => {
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
})), FT = /* @__PURE__ */ J(((e, t) => {
  t.exports = zT().isPlainObject;
})), Ch, Ih, Mh, Th, Dh;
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
function $h(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Nh(Object(r), !0).forEach(function(n) {
      KT(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Nh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function KT(e, t, r) {
  return (t = WT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function WT(e) {
  var t = UT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function UT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function ho() {
  return ho = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, ho.apply(null, arguments);
}
function Zn(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var Lh = (e, t, r, n, i) => {
  var a = r - n, o = xe(Ch || (Ch = Zn([
    "M ",
    ",",
    ""
  ])), e, t);
  return o += xe(Ih || (Ih = Zn([
    "L ",
    ",",
    ""
  ])), e + r, t), o += xe(Mh || (Mh = Zn([
    "L ",
    ",",
    ""
  ])), e + r - a / 2, t + i), o += xe(Th || (Th = Zn([
    "L ",
    ",",
    ""
  ])), e + r - a / 2 - n, t + i), o += xe(Dh || (Dh = Zn([
    "L ",
    ",",
    " Z"
  ])), e, t), o;
}, qT = {
  x: 0,
  y: 0,
  upperWidth: 0,
  lowerWidth: 0,
  height: 0,
  isUpdateAnimationActive: !1,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease"
}, HT = (e) => {
  var t = me(e, qT), { x: r, y: n, upperWidth: i, lowerWidth: a, height: o, className: l } = t, { animationEasing: u, animationDuration: s, animationBegin: c, isUpdateAnimationActive: f } = t, d = (0, v.useRef)(null), [h, p] = (0, v.useState)(-1), y = (0, v.useRef)(i), g = (0, v.useRef)(a), m = (0, v.useRef)(o), x = (0, v.useRef)(r), _ = (0, v.useRef)(n), P = Xr(e, "trapezoid-");
  if ((0, v.useEffect)(() => {
    if (d.current && d.current.getTotalLength) try {
      var W = d.current.getTotalLength();
      W && p(W);
    } catch {
    }
  }, []), r !== +r || n !== +n || i !== +i || a !== +a || o !== +o || i === 0 && a === 0 || o === 0) return null;
  var A = ne("recharts-trapezoid", l);
  if (!f) return /* @__PURE__ */ v.createElement("g", null, /* @__PURE__ */ v.createElement("path", ho({}, Oe(t), {
    className: A,
    d: Lh(r, n, i, a, o)
  })));
  var O = y.current, j = g.current, M = m.current, T = x.current, F = _.current, D = "0px ".concat(h === -1 ? 1 : h, "px"), L = "".concat(h, "px ").concat(h, "px"), $ = yy(["strokeDasharray"], s, u);
  return /* @__PURE__ */ v.createElement(Gr, {
    animationId: P,
    key: P,
    canBegin: h > 0,
    duration: s,
    easing: u,
    isActive: f,
    begin: c
  }, (W) => {
    var N = le(O, i, W), U = le(j, a, W), K = le(M, o, W), b = le(T, r, W), w = le(F, n, W);
    d.current && (y.current = N, g.current = U, m.current = K, x.current = b, _.current = w);
    var E = W > 0 ? {
      transition: $,
      strokeDasharray: L
    } : { strokeDasharray: D };
    return /* @__PURE__ */ v.createElement("path", ho({}, Oe(t), {
      className: A,
      d: Lh(b, w, N, U, K),
      ref: d,
      style: $h($h({}, E), t.style)
    }));
  });
}, VT = /* @__PURE__ */ nt(FT()), YT = [
  "option",
  "shapeType",
  "activeClassName",
  "inActiveClassName"
];
function GT(e, t) {
  if (e == null) return {};
  var r, n, i = XT(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function XT(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Rh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function po(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Rh(Object(r), !0).forEach(function(n) {
      ZT(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Rh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function ZT(e, t, r) {
  return (t = QT(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function QT(e) {
  var t = JT(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function JT(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function eD(e, t) {
  return po(po({}, t), e);
}
function tD(e, t) {
  return e === "symbols";
}
function Bh(e) {
  var { shapeType: t, elementProps: r } = e;
  switch (t) {
    case "rectangle":
      return /* @__PURE__ */ v.createElement(xy, r);
    case "trapezoid":
      return /* @__PURE__ */ v.createElement(HT, r);
    case "sector":
      return /* @__PURE__ */ v.createElement(Ay, r);
    case "symbols":
      if (tD(t, r)) return /* @__PURE__ */ v.createElement(ws, r);
      break;
    case "curve":
      return /* @__PURE__ */ v.createElement(yn, r);
    default:
      return null;
  }
}
function rD(e) {
  return /* @__PURE__ */ (0, v.isValidElement)(e) ? e.props : e;
}
function Xc(e) {
  var { option: t, shapeType: r, activeClassName: n = "recharts-active-shape", inActiveClassName: i = "recharts-shape" } = e, a = GT(e, YT), o;
  if (/* @__PURE__ */ (0, v.isValidElement)(t)) o = /* @__PURE__ */ (0, v.cloneElement)(t, po(po({}, a), rD(t)));
  else if (typeof t == "function") o = t(a, a.index);
  else if ((0, VT.default)(t) && typeof t != "boolean") {
    var l = eD(t, a);
    o = /* @__PURE__ */ v.createElement(Bh, {
      shapeType: r,
      elementProps: l
    });
  } else {
    var u = a;
    o = /* @__PURE__ */ v.createElement(Bh, {
      shapeType: r,
      elementProps: u
    });
  }
  return a.isActive ? /* @__PURE__ */ v.createElement(fe, { className: n }, o) : /* @__PURE__ */ v.createElement(fe, { className: i }, o);
}
var Zc = (e, t, r) => {
  var n = de();
  return (i, a) => (o) => {
    e?.(i, a, o), n(m0({
      activeIndex: String(a),
      activeDataKey: t,
      activeCoordinate: i.tooltipPosition,
      activeGraphicalItemId: r
    }));
  };
}, Qc = (e) => {
  var t = de();
  return (r, n) => (i) => {
    e?.(r, n, i), t(c2());
  };
}, Jc = (e, t, r) => {
  var n = de();
  return (i, a) => (o) => {
    e?.(i, a, o), n(f2({
      activeIndex: String(a),
      activeDataKey: t,
      activeCoordinate: i.tooltipPosition,
      activeGraphicalItemId: r
    }));
  };
};
function Hi(e) {
  var { tooltipEntrySettings: t } = e, r = de(), n = Se(), i = (0, v.useRef)(null);
  return (0, v.useLayoutEffect)(() => {
    n || (i.current === null ? r(o2(t)) : i.current !== t && r(l2({
      prev: i.current,
      next: t
    })), i.current = t);
  }, [
    t,
    r,
    n
  ]), (0, v.useLayoutEffect)(() => () => {
    i.current && (r(u2(i.current)), i.current = null);
  }, [r]), null;
}
function ef(e) {
  var { legendPayload: t } = e, r = de(), n = Se(), i = (0, v.useRef)(null);
  return (0, v.useLayoutEffect)(() => {
    n || (i.current === null ? r(dy(t)) : i.current !== t && r(vy({
      prev: i.current,
      next: t
    })), i.current = t);
  }, [
    r,
    n,
    t
  ]), (0, v.useLayoutEffect)(() => () => {
    i.current && (r(hy(i.current)), i.current = null);
  }, [r]), null;
}
function hb(e) {
  var { legendPayload: t } = e, r = de(), n = G(ae), i = (0, v.useRef)(null);
  return (0, v.useLayoutEffect)(() => {
    n !== "centric" && n !== "radial" || (i.current === null ? r(dy(t)) : i.current !== t && r(vy({
      prev: i.current,
      next: t
    })), i.current = t);
  }, [
    r,
    n,
    t
  ]), (0, v.useLayoutEffect)(() => () => {
    i.current && (r(hy(i.current)), i.current = null);
  }, [r]), null;
}
var Zl, nD = () => {
  var [e] = v.useState(() => ui("uid-"));
  return e;
}, iD = (Zl = v.useId) !== null && Zl !== void 0 ? Zl : nD;
function aD(e, t) {
  var r = iD();
  return t || (e ? "".concat(e, "-").concat(r) : r);
}
var oD = /* @__PURE__ */ (0, v.createContext)(void 0), Vi = (e) => {
  var { id: t, type: r, children: n } = e, i = aD("recharts-".concat(r), t);
  return /* @__PURE__ */ v.createElement(oD.Provider, { value: i }, n(i));
}, pb = qe({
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
      prepare: ye()
    },
    replaceCartesianGraphicalItem: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = st(e).cartesianItems.indexOf(r);
        i > -1 && (e.cartesianItems[i] = n);
      },
      prepare: ye()
    },
    removeCartesianGraphicalItem: {
      reducer(e, t) {
        var r = st(e).cartesianItems.indexOf(t.payload);
        r > -1 && e.cartesianItems.splice(r, 1);
      },
      prepare: ye()
    },
    addPolarGraphicalItem: {
      reducer(e, t) {
        e.polarItems.push(t.payload);
      },
      prepare: ye()
    },
    removePolarGraphicalItem: {
      reducer(e, t) {
        var r = st(e).polarItems.indexOf(t.payload);
        r > -1 && e.polarItems.splice(r, 1);
      },
      prepare: ye()
    },
    replacePolarGraphicalItem: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload, i = st(e).polarItems.indexOf(r);
        i > -1 && (e.polarItems[i] = n);
      },
      prepare: ye()
    }
  }
}), { addCartesianGraphicalItem: lD, replaceCartesianGraphicalItem: uD, removeCartesianGraphicalItem: sD, addPolarGraphicalItem: cD, removePolarGraphicalItem: fD, replacePolarGraphicalItem: dD } = pb.actions, vD = pb.reducer, hD = (e) => {
  var t = de(), r = (0, v.useRef)(null);
  return (0, v.useLayoutEffect)(() => {
    r.current === null ? t(lD(e)) : r.current !== e && t(uD({
      prev: r.current,
      next: e
    })), r.current = e;
  }, [t, e]), (0, v.useLayoutEffect)(() => () => {
    r.current && (t(sD(r.current)), r.current = null);
  }, [t]), null;
}, tf = /* @__PURE__ */ (0, v.memo)(hD), pD = (e) => {
  var t = de(), r = (0, v.useRef)(null);
  return (0, v.useLayoutEffect)(() => {
    r.current === null ? t(cD(e)) : r.current !== e && t(dD({
      prev: r.current,
      next: e
    })), r.current = e;
  }, [t, e]), (0, v.useLayoutEffect)(() => () => {
    r.current && (t(fD(r.current)), r.current = null);
  }, [t]), null;
}, mb = /* @__PURE__ */ (0, v.memo)(pD), mD = ["key"], yD = [
  "onMouseEnter",
  "onClick",
  "onMouseLeave"
], gD = ["id"], bD = ["id"];
function br() {
  return br = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, br.apply(null, arguments);
}
function Pl(e, t) {
  if (e == null) return {};
  var r, n, i = wD(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function wD(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function zh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function be(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? zh(Object(r), !0).forEach(function(n) {
      xD(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : zh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function xD(e, t, r) {
  return (t = _D(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function _D(e) {
  var t = PD(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function PD(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function OD(e) {
  var t = (0, v.useMemo)(() => Yc(e.children, yl), [e.children]), r = G((n) => NT(n, e.id, t));
  return r == null ? null : /* @__PURE__ */ v.createElement(hb, { legendPayload: r });
}
function AD(e) {
  if (!(e == null || typeof e == "boolean" || typeof e == "function")) {
    if (/* @__PURE__ */ v.isValidElement(e)) {
      var t, r = (t = e.props) === null || t === void 0 ? void 0 : t.fill;
      return typeof r == "string" ? r : void 0;
    }
    var { fill: n } = e;
    return typeof n == "string" ? n : void 0;
  }
}
var SD = /* @__PURE__ */ v.memo((e) => {
  var { dataKey: t, nameKey: r, sectors: n, stroke: i, strokeWidth: a, fill: o, name: l, hide: u, tooltipType: s, id: c, activeShape: f } = e, d = AD(f), h = {
    dataDefinedOnItem: n.map((p) => {
      var y = p.tooltipPayload;
      return d == null || y == null ? y : y.map((g) => be(be({}, g), {}, {
        color: d,
        fill: d
      }));
    }),
    getPosition: (p) => {
      var y;
      return (y = n[Number(p)]) === null || y === void 0 ? void 0 : y.tooltipPosition;
    },
    settings: {
      stroke: i,
      strokeWidth: a,
      fill: o,
      dataKey: t,
      nameKey: r,
      name: zt(l, t),
      hide: u,
      type: s,
      color: o,
      unit: "",
      graphicalItemId: c
    }
  };
  return /* @__PURE__ */ v.createElement(Hi, { tooltipEntrySettings: h });
}), ED = (e, t) => e > t ? "start" : e < t ? "end" : "middle", kD = (e, t, r) => Ue(typeof t == "function" ? t(e) : t, r, r * 0.8), jD = (e, t, r) => {
  var { top: n, left: i, width: a, height: o } = t, l = _y(a, o);
  return {
    cx: i + Ue(e.cx, a, a / 2),
    cy: n + Ue(e.cy, o, o / 2),
    innerRadius: Ue(e.innerRadius, l, 0),
    outerRadius: kD(r, e.outerRadius, l),
    maxRadius: e.maxRadius || Math.sqrt(a * a + o * o) / 2
  };
}, CD = (e, t) => Ne(t - e) * Math.min(Math.abs(t - e), 360), ID = (e, t) => {
  if (/* @__PURE__ */ v.isValidElement(e)) return /* @__PURE__ */ v.cloneElement(e, t);
  if (typeof e == "function") return e(t);
  var r = ne("recharts-pie-label-line", typeof e != "boolean" ? e.className : ""), { key: n } = t, i = Pl(t, mD);
  return /* @__PURE__ */ v.createElement(yn, br({}, i, {
    type: "linear",
    className: r
  }));
}, MD = (e, t, r) => {
  if (/* @__PURE__ */ v.isValidElement(e)) return /* @__PURE__ */ v.cloneElement(e, t);
  var n = r;
  if (typeof e == "function" && (n = e(t), /* @__PURE__ */ v.isValidElement(n)))
    return n;
  var i = ne("recharts-pie-label-text", _l(e));
  return /* @__PURE__ */ v.createElement(zn, br({}, t, {
    alignmentBaseline: "middle",
    className: i
  }), n);
};
function TD(e) {
  var { sectors: t, props: r, showLabels: n } = e, { label: i, labelLine: a, dataKey: o } = r;
  if (!n || !i || !t) return null;
  var l = he(r), u = Zt(i), s = Zt(a), c = typeof i == "object" && "offsetRadius" in i && typeof i.offsetRadius == "number" && i.offsetRadius || 20, f = t.map((d, h) => {
    var p = (d.startAngle + d.endAngle) / 2, y = ce(d.cx, d.cy, d.outerRadius + c, p), g = be(be(be(be({}, l), d), {}, { stroke: "none" }, u), {}, {
      index: h,
      textAnchor: ED(y.x, d.cx)
    }, y), m = be(be(be(be({}, l), d), {}, {
      fill: "none",
      stroke: d.fill
    }, s), {}, {
      index: h,
      points: [ce(d.cx, d.cy, d.outerRadius, p), y],
      key: "line"
    });
    return /* @__PURE__ */ v.createElement(Te, {
      zIndex: ge.label,
      key: "label-".concat(d.startAngle, "-").concat(d.endAngle, "-").concat(d.midAngle, "-").concat(h)
    }, /* @__PURE__ */ v.createElement(fe, null, a && ID(a, m), MD(i, g, ue(d, o))));
  });
  return /* @__PURE__ */ v.createElement(fe, { className: "recharts-pie-labels" }, f);
}
function DD(e) {
  var { sectors: t, props: r, showLabels: n } = e, { label: i } = r;
  return typeof i == "object" && i != null && "position" in i ? /* @__PURE__ */ v.createElement(qi, { label: i }) : /* @__PURE__ */ v.createElement(TD, {
    sectors: t,
    props: r,
    showLabels: n
  });
}
function ND(e) {
  var { sectors: t, activeShape: r, inactiveShape: n, allOtherPieProps: i, shape: a, id: o } = e, l = G(gr), u = G(Nc), s = G(M0), { onMouseEnter: c, onClick: f, onMouseLeave: d } = i, h = Pl(i, yD), p = Zc(c, i.dataKey, o), y = Qc(d), g = Jc(f, i.dataKey, o);
  return t == null || t.length === 0 ? null : /* @__PURE__ */ v.createElement(v.Fragment, null, t.map((m, x) => {
    if (m?.startAngle === 0 && m?.endAngle === 0 && t.length !== 1) return null;
    var _ = s == null || s === o, P = String(x) === l && (u == null || i.dataKey === u) && _, A = r && P ? r : l ? n : null, O = be(be({}, m), {}, {
      stroke: m.stroke,
      tabIndex: -1,
      [Jm]: x,
      [sP]: o
    });
    return /* @__PURE__ */ v.createElement(fe, br({
      key: "sector-".concat(m?.startAngle, "-").concat(m?.endAngle, "-").concat(m.midAngle, "-").concat(x),
      tabIndex: -1,
      className: "recharts-pie-sector"
    }, Vr(h, m, x), {
      onMouseEnter: p(m, x),
      onMouseLeave: y(m, x),
      onClick: g(m, x)
    }), /* @__PURE__ */ v.createElement(Xc, br({
      option: a ?? A,
      index: x,
      shapeType: "sector",
      isActive: P
    }, O)));
  }));
}
function $D(e) {
  var t, { pieSettings: r, displayedData: n, cells: i, offset: a } = e, { cornerRadius: o, startAngle: l, endAngle: u, dataKey: s, nameKey: c, tooltipType: f } = r, d = Math.abs(r.minAngle), h = CD(l, u), p = Math.abs(h), y = n.length <= 1 ? 0 : (t = r.paddingAngle) !== null && t !== void 0 ? t : 0, g = n.filter((j) => ue(j, s, 0) !== 0).length, m = (p >= 360 ? g : g - 1) * y, x = n.reduce((j, M) => {
    var T = ue(M, s, 0);
    return j + (Z(T) ? T : 0);
  }, 0), _ = d > 0 && x > 0 && n.some((j) => {
    var M = ue(j, s, 0), T = (Z(M) ? M : 0) / x;
    return M !== 0 && T * p < d;
  }) ? d : 0, P = p - g * _ - m, A;
  if (x > 0) {
    var O;
    A = n.map((j, M) => {
      var T = ue(j, s, 0), F = ue(j, c, M), D = jD(r, a, j), L = (Z(T) ? T : 0) / x, $, W = be(be({}, j), i && i[M] && i[M].props), N = W != null && "fill" in W && typeof W.fill == "string" ? W.fill : r.fill;
      M ? $ = O.endAngle + Ne(h) * y * (T !== 0 ? 1 : 0) : $ = l;
      var U = $ + Ne(h) * ((T !== 0 ? _ : 0) + L * P), K = ($ + U) / 2, b = (D.innerRadius + D.outerRadius) / 2, w = [{
        name: F,
        value: T,
        payload: W,
        dataKey: s,
        type: f,
        color: N,
        fill: N,
        graphicalItemId: r.id
      }], E = ce(D.cx, D.cy, b, K);
      return O = be(be(be(be({}, r.presentationProps), {}, {
        percent: L,
        cornerRadius: typeof o == "string" ? parseFloat(o) : o,
        name: F,
        tooltipPayload: w,
        midAngle: K,
        middleRadius: b,
        tooltipPosition: E
      }, W), D), {}, {
        value: T,
        dataKey: s,
        startAngle: $,
        endAngle: U,
        payload: W,
        paddingAngle: T !== 0 ? Ne(h) * y : 0
      }), O;
    });
  }
  return A;
}
function LD(e) {
  var { showLabels: t, sectors: r, children: n } = e, i = (0, v.useMemo)(() => !t || !r ? [] : r.map((a) => ({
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
  return /* @__PURE__ */ v.createElement(oM, { value: t ? i : void 0 }, n);
}
function RD(e) {
  var { props: t, previousSectorsRef: r, id: n } = e, { sectors: i, isAnimationActive: a, animationBegin: o, animationDuration: l, animationEasing: u, activeShape: s, inactiveShape: c, onAnimationStart: f, onAnimationEnd: d } = t, h = Xr(t, "recharts-pie-"), p = r.current, [y, g] = (0, v.useState)(!1), m = (0, v.useCallback)(() => {
    typeof d == "function" && d(), g(!1);
  }, [d]), x = (0, v.useCallback)(() => {
    typeof f == "function" && f(), g(!0);
  }, [f]);
  return /* @__PURE__ */ v.createElement(LD, {
    showLabels: !y,
    sectors: i
  }, /* @__PURE__ */ v.createElement(Gr, {
    animationId: h,
    begin: o,
    duration: l,
    isActive: a,
    easing: u,
    onAnimationStart: x,
    onAnimationEnd: m,
    key: h
  }, (_) => {
    var P, A = [], O = i && i[0], j = (P = O?.startAngle) !== null && P !== void 0 ? P : 0;
    return i?.forEach((M, T) => {
      var F = p && p[T], D = T > 0 ? (0, Br.default)(M, "paddingAngle", 0) : 0;
      if (F) {
        var L = le(F.endAngle - F.startAngle, M.endAngle - M.startAngle, _), $ = be(be({}, M), {}, {
          startAngle: j + D,
          endAngle: j + L + D
        });
        A.push($), j = $.endAngle;
      } else {
        var { endAngle: W, startAngle: N } = M, U = le(0, W - N, _), K = be(be({}, M), {}, {
          startAngle: j + D,
          endAngle: j + U + D
        });
        A.push(K), j = K.endAngle;
      }
    }), r.current = A, /* @__PURE__ */ v.createElement(fe, null, /* @__PURE__ */ v.createElement(ND, {
      sectors: A,
      activeShape: s,
      inactiveShape: c,
      allOtherPieProps: t,
      shape: t.shape,
      id: n
    }));
  }), /* @__PURE__ */ v.createElement(DD, {
    showLabels: !y,
    sectors: i,
    props: t
  }), t.children);
}
var BD = {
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
  zIndex: ge.area
};
function zD(e) {
  var { id: t } = e, r = Pl(e, gD), { hide: n, className: i, rootTabIndex: a } = e, o = (0, v.useMemo)(() => Yc(e.children, yl), [e.children]), l = G((c) => $T(c, t, o)), u = (0, v.useRef)(null), s = ne("recharts-pie", i);
  return n || l == null ? (u.current = null, /* @__PURE__ */ v.createElement(fe, {
    tabIndex: a,
    className: s
  })) : /* @__PURE__ */ v.createElement(Te, { zIndex: e.zIndex }, /* @__PURE__ */ v.createElement(SD, {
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
  }), /* @__PURE__ */ v.createElement(fe, {
    tabIndex: a,
    className: s
  }, /* @__PURE__ */ v.createElement(RD, {
    props: be(be({}, r), {}, { sectors: l }),
    previousSectorsRef: u,
    id: t
  })));
}
function FD(e) {
  var t = me(e, BD), { id: r } = t, n = Pl(t, bD), i = he(n);
  return /* @__PURE__ */ v.createElement(Vi, {
    id: r,
    type: "pie"
  }, (a) => /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(mb, {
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
  }), /* @__PURE__ */ v.createElement(OD, br({}, n, { id: a })), /* @__PURE__ */ v.createElement(zD, br({}, n, { id: a }))));
}
var KD = FD;
KD.displayName = "Pie";
var WD = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return r[r.length - 1];
  }
  e.last = t;
})), UD = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  function t(r) {
    return Array.isArray(r) ? r : Array.from(r);
  }
  e.toArray = t;
})), qD = /* @__PURE__ */ J(((e) => {
  Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  var t = WD(), r = UD(), n = _s();
  function i(a) {
    if (n.isArrayLike(a))
      return t.last(r.toArray(a));
  }
  e.last = i;
})), HD = /* @__PURE__ */ J(((e, t) => {
  t.exports = qD().last;
})), VD = ["points"];
function Fh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Ql(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Fh(Object(r), !0).forEach(function(n) {
      YD(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Fh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function YD(e, t, r) {
  return (t = GD(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function GD(e) {
  var t = XD(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function XD(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function mo() {
  return mo = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, mo.apply(null, arguments);
}
function ZD(e, t) {
  if (e == null) return {};
  var r, n, i = QD(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function QD(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function JD(e) {
  var { option: t, dotProps: r, className: n } = e;
  if (/* @__PURE__ */ (0, v.isValidElement)(t)) return /* @__PURE__ */ (0, v.cloneElement)(t, r);
  if (typeof t == "function") return t(r);
  var i = ne(n, typeof t != "boolean" ? t.className : ""), a = r ?? {}, { points: o } = a, l = ZD(a, VD);
  return /* @__PURE__ */ v.createElement(Fc, mo({}, l, { className: i }));
}
function eN(e, t) {
  return e == null ? !1 : t ? !0 : e.length === 1;
}
function rf(e) {
  var { points: t, dot: r, className: n, dotClassName: i, dataKey: a, baseProps: o, needClip: l, clipPathId: u, zIndex: s = ge.scatter } = e;
  if (!eN(t, r)) return null;
  var c = Gc(r), f = R1(r), d = t.map((p, y) => {
    var g, m, x = Ql(Ql(Ql({ r: 3 }, o), f), {}, {
      index: y,
      cx: (g = p.x) !== null && g !== void 0 ? g : void 0,
      cy: (m = p.y) !== null && m !== void 0 ? m : void 0,
      dataKey: a,
      value: p.value,
      payload: p.payload,
      points: t
    });
    return /* @__PURE__ */ v.createElement(JD, {
      key: "dot-".concat(y),
      option: r,
      dotProps: x,
      className: i
    });
  }), h = {};
  return l && u != null && (h.clipPath = "url(#clipPath-".concat(c ? "" : "dots-").concat(u, ")")), /* @__PURE__ */ v.createElement(Te, { zIndex: s }, /* @__PURE__ */ v.createElement(fe, mo({ className: n }, h), d));
}
function Kh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Wh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Kh(Object(r), !0).forEach(function(n) {
      tN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Kh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function tN(e, t, r) {
  return (t = rN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function rN(e) {
  var t = nN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function nN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var yb = qe({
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
      prepare: ye()
    },
    replaceXAxis: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload;
        e.xAxis[r.id] !== void 0 && (r.id !== n.id && delete e.xAxis[r.id], e.xAxis[n.id] = n);
      },
      prepare: ye()
    },
    removeXAxis: {
      reducer(e, t) {
        delete e.xAxis[t.payload.id];
      },
      prepare: ye()
    },
    addYAxis: {
      reducer(e, t) {
        e.yAxis[t.payload.id] = t.payload;
      },
      prepare: ye()
    },
    replaceYAxis: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload;
        e.yAxis[r.id] !== void 0 && (r.id !== n.id && delete e.yAxis[r.id], e.yAxis[n.id] = n);
      },
      prepare: ye()
    },
    removeYAxis: {
      reducer(e, t) {
        delete e.yAxis[t.payload.id];
      },
      prepare: ye()
    },
    addZAxis: {
      reducer(e, t) {
        e.zAxis[t.payload.id] = t.payload;
      },
      prepare: ye()
    },
    replaceZAxis: {
      reducer(e, t) {
        var { prev: r, next: n } = t.payload;
        e.zAxis[r.id] !== void 0 && (r.id !== n.id && delete e.zAxis[r.id], e.zAxis[n.id] = n);
      },
      prepare: ye()
    },
    removeZAxis: {
      reducer(e, t) {
        delete e.zAxis[t.payload.id];
      },
      prepare: ye()
    },
    updateYAxisWidth(e, t) {
      var { id: r, width: n } = t.payload, i = e.yAxis[r];
      if (i) {
        var a, o = i.widthHistory || [];
        if (o.length === 3 && o[0] === o[2] && n === o[1] && n !== i.width && Math.abs(n - ((a = o[0]) !== null && a !== void 0 ? a : 0)) <= 1) return;
        var l = [...o, n].slice(-3);
        e.yAxis[r] = Wh(Wh({}, i), {}, {
          width: n,
          widthHistory: l
        });
      }
    }
  }
}), { addXAxis: iN, replaceXAxis: aN, removeXAxis: oN, addYAxis: lN, replaceYAxis: uN, removeYAxis: sN, addZAxis: AF, replaceZAxis: SF, removeZAxis: EF, updateYAxisWidth: cN } = yb.actions, fN = yb.reducer, dN = I([Ce], (e) => ({
  top: e.top,
  bottom: e.bottom,
  left: e.left,
  right: e.right
})), vN = I([
  dN,
  rr,
  nr
], (e, t, r) => {
  if (!(!e || t == null || r == null))
    return {
      x: e.left,
      y: e.top,
      width: Math.max(0, t - e.left - e.right),
      height: Math.max(0, r - e.top - e.bottom)
    };
}), Ol = () => G(vN), hN = () => G(X2);
function Uh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function Jl(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Uh(Object(r), !0).forEach(function(n) {
      pN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Uh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function pN(e, t, r) {
  return (t = mN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function mN(e) {
  var t = yN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function yN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var gN = (e) => {
  var { point: t, childIndex: r, mainColor: n, activeDot: i, dataKey: a, clipPath: o } = e;
  if (i === !1 || t.x == null || t.y == null) return null;
  var l = Jl(Jl(Jl({}, {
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
  }), Zt(i)), xs(i)), u;
  return /* @__PURE__ */ (0, v.isValidElement)(i) ? u = /* @__PURE__ */ (0, v.cloneElement)(i, l) : typeof i == "function" ? u = i(l) : u = /* @__PURE__ */ v.createElement(Fc, l), /* @__PURE__ */ v.createElement(fe, {
    className: "recharts-active-dot",
    clipPath: o
  }, u);
};
function yo(e) {
  var { points: t, mainColor: r, activeDot: n, itemDataKey: i, clipPath: a, zIndex: o = ge.activeDot } = e, l = G(gr), u = hN();
  if (t == null || u == null) return null;
  var s = t.find((c) => u.includes(c.payload));
  return ve(s) ? null : /* @__PURE__ */ v.createElement(Te, { zIndex: o }, /* @__PURE__ */ v.createElement(gN, {
    point: s,
    childIndex: Number(l),
    mainColor: r,
    dataKey: i,
    activeDot: n,
    clipPath: a
  }));
}
function qh(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function go(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? qh(Object(r), !0).forEach(function(n) {
      bN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : qh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function bN(e, t, r) {
  return (t = wN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function wN(e) {
  var t = xN(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function xN(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var gb = (e, t) => Fn(e, "radiusAxis", t), _N = I([gb], (e) => {
  if (e != null)
    return { scale: e };
}), PN = I([Mi, gb], (e, t) => {
  if (!(e == null || t == null))
    return go(go({}, e), {}, { scale: t });
}), ON = (e, t, r, n) => Kn(e, "radiusAxis", t, n), bb = (e, t, r) => Tn(e, r), wb = (e, t, r) => Fn(e, "angleAxis", r), AN = I([bb, wb], (e, t) => {
  if (!(e == null || t == null))
    return go(go({}, e), {}, { scale: t });
}), SN = (e, t, r, n) => Kn(e, "angleAxis", r, n), EN = I([
  bb,
  wb,
  Dn
], (e, t, r) => {
  if (!(r == null || t == null))
    return {
      scale: t,
      type: e.type,
      dataKey: e.dataKey,
      cx: r.cx,
      cy: r.cy
    };
}), kN = (e, t, r, n, i) => i, jN = I([
  ae,
  PN,
  ON,
  AN,
  SN
], (e, t, r, n, i) => ft(e, "radiusAxis") ? $t(t, r, !1) : $t(n, i, !1)), CN = I([Kc, kN], (e, t) => {
  if (e != null) {
    var r = e.find((n) => n.type === "radar" && t === n.id);
    return r?.dataKey;
  }
}), IN = I([
  _N,
  EN,
  In,
  CN,
  jN
], (e, t, r, n, i) => {
  var { chartData: a, dataStartIndex: o, dataEndIndex: l } = r;
  if (!(e == null || t == null || a == null || i == null || n == null))
    return KN({
      radiusAxis: e,
      angleAxis: t,
      displayedData: a.slice(o, l + 1),
      dataKey: n,
      bandSize: i
    });
}), MN = /* @__PURE__ */ nt(HD()), TN = ["id"];
function _i() {
  return _i = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, _i.apply(null, arguments);
}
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
function Ze(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Hh(Object(r), !0).forEach(function(n) {
      DN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Hh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function DN(e, t, r) {
  return (t = NN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function NN(e) {
  var t = $N(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function $N(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function LN(e, t) {
  if (e == null) return {};
  var r, n, i = RN(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function RN(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function nf(e, t) {
  return e && e !== "none" ? e : t;
}
var BN = (e) => {
  var { dataKey: t, name: r, stroke: n, fill: i, legendType: a, hide: o } = e;
  return [{
    inactive: o,
    dataKey: t,
    type: a,
    color: nf(n, i),
    value: zt(r, t),
    payload: e
  }];
}, zN = /* @__PURE__ */ v.memo((e) => {
  var { dataKey: t, stroke: r, strokeWidth: n, fill: i, name: a, hide: o, tooltipType: l, id: u } = e, s = {
    dataDefinedOnItem: void 0,
    getPosition: Ot,
    settings: {
      stroke: r,
      strokeWidth: n,
      fill: i,
      nameKey: void 0,
      dataKey: t,
      name: zt(a, t),
      hide: o,
      type: l,
      color: nf(r, i),
      unit: "",
      graphicalItemId: u
    }
  };
  return /* @__PURE__ */ v.createElement(Hi, { tooltipEntrySettings: s });
});
function FN(e) {
  var { points: t, props: r } = e, { dot: n, dataKey: i } = r, { id: a } = r, o = he(LN(r, TN));
  return /* @__PURE__ */ v.createElement(rf, {
    points: t,
    dot: n,
    className: "recharts-radar-dots",
    dotClassName: "recharts-radar-dot",
    dataKey: i,
    baseProps: o
  });
}
function KN(e) {
  var { radiusAxis: t, angleAxis: r, displayedData: n, dataKey: i, bandSize: a } = e, { cx: o, cy: l } = r, u = !1, s = [], c = r.type !== "number" ? a ?? 0 : 0;
  n.forEach((d, h) => {
    var p, y, g = ue(d, r.dataKey, h), m = ue(d, i), x = ((p = r.scale.map(g)) !== null && p !== void 0 ? p : 0) + c, _ = Array.isArray(m) ? (0, MN.default)(m) : m, P = ve(_) ? 0 : (y = t.scale.map(_)) !== null && y !== void 0 ? y : 0;
    Array.isArray(m) && m.length >= 2 && (u = !0), s.push(Ze(Ze({}, ce(o, l, P, x)), {}, {
      name: g,
      value: m,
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
      var h, p = d.value[0], y = ve(p) ? 0 : (h = t.scale.map(p)) !== null && h !== void 0 ? h : 0;
      f.push(Ze(Ze({}, d), {}, { radius: y }, ce(o, l, y, d.angle)));
    } else f.push(d);
  }), {
    points: s,
    isRange: u,
    baseLinePoints: f
  };
}
function WN(e) {
  var { showLabels: t, points: r, children: n } = e, i = r.map((a) => {
    var o, l = {
      x: a.x,
      y: a.y,
      width: 0,
      lowerWidth: 0,
      upperWidth: 0,
      height: 0
    };
    return Ze(Ze({}, l), {}, {
      value: (o = a.value) !== null && o !== void 0 ? o : "",
      payload: a.payload,
      parentViewBox: void 0,
      viewBox: l,
      fill: void 0
    });
  });
  return /* @__PURE__ */ v.createElement(gl, { value: t ? i : void 0 }, n);
}
function UN(e) {
  var { points: t, baseLinePoints: r, props: n } = e;
  if (t == null) return null;
  var { shape: i, isRange: a, connectNulls: o } = n, l = (c) => {
    var { onMouseEnter: f } = n;
    f && f(n, c);
  }, u = (c) => {
    var { onMouseLeave: f } = n;
    f && f(n, c);
  }, s;
  return /* @__PURE__ */ v.isValidElement(i) ? s = /* @__PURE__ */ v.cloneElement(i, Ze(Ze({}, n), {}, { points: t })) : typeof i == "function" ? s = i(Ze(Ze({}, n), {}, { points: t })) : s = /* @__PURE__ */ v.createElement(ab, _i({}, Oe(n), {
    onMouseEnter: l,
    onMouseLeave: u,
    points: t,
    baseLinePoints: a ? r : void 0,
    connectNulls: o
  })), /* @__PURE__ */ v.createElement(fe, { className: "recharts-radar-polygon" }, s, /* @__PURE__ */ v.createElement(FN, {
    props: n,
    points: t
  }));
}
var Vh = (e, t, r) => (n, i) => {
  var a = e && e[Math.floor(i * t)];
  return a ? Ze(Ze({}, n), {}, {
    x: le(a.x, n.x, r),
    y: le(a.y, n.y, r)
  }) : Ze(Ze({}, n), {}, {
    x: le(n.cx, n.x, r),
    y: le(n.cy, n.y, r)
  });
};
function qN(e) {
  var { props: t, previousPointsRef: r, previousBaseLinePointsRef: n } = e, { points: i, baseLinePoints: a, isAnimationActive: o, animationBegin: l, animationDuration: u, animationEasing: s, onAnimationEnd: c, onAnimationStart: f } = t, d = r.current, h = n.current, p = d ? d.length / i.length : 1, y = h ? h.length / a.length : 1, g = Xr(t, "recharts-radar-"), [m, x] = (0, v.useState)(!1), _ = !m, P = (0, v.useCallback)(() => {
    typeof c == "function" && c(), x(!1);
  }, [c]), A = (0, v.useCallback)(() => {
    typeof f == "function" && f(), x(!0);
  }, [f]);
  return /* @__PURE__ */ v.createElement(WN, {
    showLabels: _,
    points: i
  }, /* @__PURE__ */ v.createElement(Gr, {
    animationId: g,
    begin: l,
    duration: u,
    isActive: o,
    easing: s,
    key: "radar-".concat(g),
    onAnimationEnd: P,
    onAnimationStart: A
  }, (O) => {
    var j = O === 1 ? i : i.map(Vh(d, p, O)), M = O === 1 ? a : a?.map(Vh(h, y, O));
    return O > 0 && (r.current = j, n.current = M), /* @__PURE__ */ v.createElement(UN, {
      points: j,
      baseLinePoints: M,
      props: t
    });
  }), /* @__PURE__ */ v.createElement(qi, { label: t.label }), t.children);
}
function HN(e) {
  var t = (0, v.useRef)(void 0), r = (0, v.useRef)(void 0);
  return /* @__PURE__ */ v.createElement(qN, {
    props: e,
    previousPointsRef: t,
    previousBaseLinePointsRef: r
  });
}
var VN = {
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
  zIndex: ge.area
};
function YN(e) {
  var { hide: t, className: r, points: n } = e;
  if (t) return null;
  var i = ne("recharts-radar", r);
  return /* @__PURE__ */ v.createElement(Te, { zIndex: e.zIndex }, /* @__PURE__ */ v.createElement(fe, { className: i }, /* @__PURE__ */ v.createElement(HN, e)), /* @__PURE__ */ v.createElement(yo, {
    points: n,
    mainColor: nf(e.stroke, e.fill),
    itemDataKey: e.dataKey,
    activeDot: e.activeDot
  }));
}
function GN(e) {
  var t = Se(), r = G((n) => IN(n, e.radiusAxisId, e.angleAxisId, t, e.id));
  return r?.points == null ? null : /* @__PURE__ */ v.createElement(YN, _i({}, e, {
    points: r?.points,
    baseLinePoints: r?.baseLinePoints,
    isRange: r?.isRange
  }));
}
function XN(e) {
  var t = me(e, VN);
  return /* @__PURE__ */ v.createElement(Vi, {
    id: t.id,
    type: "radar"
  }, (r) => /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(mb, {
    type: "radar",
    id: r,
    data: void 0,
    dataKey: t.dataKey,
    hide: t.hide,
    angleAxisId: t.angleAxisId,
    radiusAxisId: t.radiusAxisId
  }), /* @__PURE__ */ v.createElement(hb, { legendPayload: BN(t) }), /* @__PURE__ */ v.createElement(zN, {
    dataKey: t.dataKey,
    stroke: t.stroke,
    strokeWidth: t.strokeWidth,
    fill: t.fill,
    name: t.name,
    hide: t.hide,
    tooltipType: t.tooltipType,
    id: r
  }), /* @__PURE__ */ v.createElement(GN, _i({}, t, { id: r }))));
}
XN.displayName = "Radar";
var Yh = (e, t, r) => {
  var n = r ?? e;
  if (!ve(n))
    return Ue(n, t, 0);
}, ZN = (e, t, r) => {
  var n = {}, i = e.filter(el), a = e.filter((s) => s.stackId == null), o = i.reduce((s, c) => {
    var f = s[c.stackId];
    return f == null && (f = []), f.push(c), s[c.stackId] = f, s;
  }, n), l = Object.entries(o).map((s) => {
    var c, [f, d] = s;
    return {
      stackId: f,
      dataKeys: d.map((h) => h.dataKey),
      barSize: Yh(t, r, (c = d[0]) === null || c === void 0 ? void 0 : c.barSize)
    };
  }), u = a.map((s) => ({
    stackId: void 0,
    dataKeys: [s.dataKey].filter((c) => c != null),
    barSize: Yh(t, r, s.barSize)
  }));
  return [...l, ...u];
};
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
function va(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Gh(Object(r), !0).forEach(function(n) {
      QN(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Gh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function QN(e, t, r) {
  return (t = JN(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function JN(e) {
  var t = e$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function e$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function t$(e, t, r, n, i) {
  var a, o = n.length;
  if (!(o < 1)) {
    var l = Ue(e, r, 0, !0), u, s = [];
    if (ie((a = n[0]) === null || a === void 0 ? void 0 : a.barSize)) {
      var c = !1, f = r / o, d = n.reduce((m, x) => m + (x.barSize || 0), 0);
      d += (o - 1) * l, d >= r && (d -= (o - 1) * l, l = 0), d >= r && f > 0 && (c = !0, f *= 0.9, d = o * f);
      var h = {
        offset: ((r - d) / 2 >> 0) - l,
        size: 0
      };
      u = n.reduce((m, x) => {
        var _, P = {
          stackId: x.stackId,
          dataKeys: x.dataKeys,
          position: {
            offset: h.offset + h.size + l,
            size: c ? f : (_ = x.barSize) !== null && _ !== void 0 ? _ : 0
          }
        }, A = [...m, P];
        return h = P.position, A;
      }, s);
    } else {
      var p = Ue(t, r, 0, !0);
      r - 2 * p - (o - 1) * l <= 0 && (l = 0);
      var y = (r - 2 * p - (o - 1) * l) / o;
      y > 1 && (y >>= 0);
      var g = ie(i) ? Math.min(y, i) : y;
      u = n.reduce((m, x, _) => [...m, {
        stackId: x.stackId,
        dataKeys: x.dataKeys,
        position: {
          offset: p + (y + l) * _ + (y - g) / 2,
          size: g
        }
      }], s);
    }
    return u;
  }
}
var r$ = (e, t, r, n, i, a, o) => {
  var l = ve(o) ? t : o, u = t$(r, n, i !== a ? i : a, e, l);
  return i !== a && u != null && (u = u.map((s) => va(va({}, s), {}, { position: va(va({}, s.position), {}, { offset: s.position.offset - i / 2 }) }))), u;
}, n$ = (e, t) => {
  var r = Jo(t);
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
}, i$ = (e, t) => {
  if (!(e == null || t == null)) {
    var r = e.find((n) => n.stackId === t.stackId && t.dataKey != null && n.dataKeys.includes(t.dataKey));
    if (r != null)
      return r.position;
  }
};
function a$(e, t) {
  return e && typeof e == "object" && "zIndex" in e && typeof e.zIndex == "number" && ie(e.zIndex) ? e.zIndex : t;
}
var xb = (e) => {
  var { chartData: t } = e, r = de(), n = Se();
  return (0, v.useEffect)(() => n ? () => {
  } : (r(Qv(t)), () => {
    r(Qv(void 0));
  }), [
    t,
    r,
    n
  ]), null;
}, Xh = {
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
}, _b = qe({
  name: "brush",
  initialState: Xh,
  reducers: { setBrushSettings(e, t) {
    return t.payload == null ? Xh : t.payload;
  } }
}), { setBrushSettings: kF } = _b.actions, o$ = _b.reducer;
function l$(e) {
  return (e % 180 + 180) % 180;
}
var u$ = function(t) {
  var { width: r, height: n } = t, i = l$(arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0) * Math.PI / 180, a = Math.atan(n / r), o = i > a && i < Math.PI - a ? n / Math.sin(i) : r / Math.cos(i);
  return Math.abs(o);
}, s$ = {
  dots: [],
  areas: [],
  lines: []
}, Pb = qe({
  name: "referenceElements",
  initialState: s$,
  reducers: {
    addDot: (e, t) => {
      e.dots.push(t.payload);
    },
    removeDot: (e, t) => {
      var r = st(e).dots.findIndex((n) => n === t.payload);
      r !== -1 && e.dots.splice(r, 1);
    },
    addArea: (e, t) => {
      e.areas.push(t.payload);
    },
    removeArea: (e, t) => {
      var r = st(e).areas.findIndex((n) => n === t.payload);
      r !== -1 && e.areas.splice(r, 1);
    },
    addLine: (e, t) => {
      e.lines.push(t.payload);
    },
    removeLine: (e, t) => {
      var r = st(e).lines.findIndex((n) => n === t.payload);
      r !== -1 && e.lines.splice(r, 1);
    }
  }
}), { addDot: jF, removeDot: CF, addArea: IF, removeArea: MF, addLine: TF, removeLine: DF } = Pb.actions, c$ = Pb.reducer, f$ = /* @__PURE__ */ (0, v.createContext)(void 0), d$ = (e) => {
  var { children: t } = e, [r] = (0, v.useState)("".concat(ui("recharts"), "-clip")), n = Ol();
  if (n == null) return null;
  var { x: i, y: a, width: o, height: l } = n;
  return /* @__PURE__ */ v.createElement(f$.Provider, { value: r }, /* @__PURE__ */ v.createElement("defs", null, /* @__PURE__ */ v.createElement("clipPath", { id: r }, /* @__PURE__ */ v.createElement("rect", {
    x: i,
    y: a,
    height: l,
    width: o
  }))), t);
};
function Ob(e, t) {
  if (t < 1) return [];
  if (t === 1) return e;
  for (var r = [], n = 0; n < e.length; n += t) {
    var i = e[n];
    i !== void 0 && r.push(i);
  }
  return r;
}
function v$(e, t, r) {
  return u$({
    width: e.width + t.width,
    height: e.height + t.height
  }, r);
}
function h$(e, t, r) {
  var n = r === "width", { x: i, y: a, width: o, height: l } = e;
  return t === 1 ? {
    start: n ? i : a,
    end: n ? i + o : a + l
  } : {
    start: n ? i + o : a + l,
    end: n ? i : a
  };
}
function Pi(e, t, r, n, i) {
  if (e * t < e * n || e * t > e * i) return !1;
  var a = r();
  return e * (t - e * a / 2 - n) >= 0 && e * (t + e * a / 2 - i) <= 0;
}
function p$(e, t) {
  return Ob(e, t + 1);
}
function m$(e, t, r, n, i) {
  for (var a = (n || []).slice(), { start: o, end: l } = t, u = 0, s = 1, c = o, f = function() {
    var p = n?.[u];
    if (p === void 0) return { v: Ob(n, s) };
    var y = u, g, m = () => (g === void 0 && (g = r(p, y)), g), x = p.coordinate, _ = u === 0 || Pi(e, x, m, c, l);
    _ || (u = 0, c = o, s += 1), _ && (c = x + e * (m() / 2 + i), u += s);
  }, d; s <= a.length; )
    if (d = f(), d) return d.v;
  return [];
}
function y$(e, t, r, n, i) {
  var a = (n || []).slice().length;
  if (a === 0) return [];
  for (var { start: o, end: l } = t, u = 1; u <= a; u++) {
    for (var s = (a - 1) % u, c = o, f = !0, d = function() {
      var _ = n[p];
      if (_ == null) return 0;
      var P = p, A, O = () => (A === void 0 && (A = r(_, P)), A), j = _.coordinate, M = p === s || Pi(e, j, O, c, l);
      if (!M)
        return f = !1, 1;
      M && (c = j + e * (O() / 2 + i));
    }, h, p = s; p < a && (h = d(), !(h !== 0 && h === 1)); p += u)
      ;
    if (f) {
      for (var y = [], g = s; g < a; g += u) {
        var m = n[g];
        m != null && y.push(m);
      }
      return y;
    }
  }
  return [];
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
function Fe(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Zh(Object(r), !0).forEach(function(n) {
      g$(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Zh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function g$(e, t, r) {
  return (t = b$(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function b$(e) {
  var t = w$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function w$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function x$(e, t, r, n, i) {
  for (var a = (n || []).slice(), o = a.length, { start: l } = t, { end: u } = t, s = function(d) {
    var h = a[d];
    if (h == null) return 1;
    var p = h, y, g = () => (y === void 0 && (y = r(h, d)), y);
    if (d === o - 1) {
      var m = e * (p.coordinate + e * g() / 2 - u);
      a[d] = p = Fe(Fe({}, p), {}, { tickCoord: m > 0 ? p.coordinate - m * e : p.coordinate });
    } else a[d] = p = Fe(Fe({}, p), {}, { tickCoord: p.coordinate });
    p.tickCoord != null && Pi(e, p.tickCoord, g, l, u) && (u = p.tickCoord - e * (g() / 2 + i), a[d] = Fe(Fe({}, p), {}, { isShow: !0 }));
  }, c = o - 1; c >= 0; c--) s(c);
  return a;
}
function _$(e, t, r, n, i, a) {
  var o = (n || []).slice(), l = o.length, { start: u, end: s } = t;
  if (a) {
    var c = n[l - 1];
    if (c != null) {
      var f = r(c, l - 1), d = e * (c.coordinate + e * f / 2 - s);
      o[l - 1] = c = Fe(Fe({}, c), {}, { tickCoord: d > 0 ? c.coordinate - d * e : c.coordinate }), c.tickCoord != null && Pi(e, c.tickCoord, () => f, u, s) && (s = c.tickCoord - e * (f / 2 + i), o[l - 1] = Fe(Fe({}, c), {}, { isShow: !0 }));
    }
  }
  for (var h = a ? l - 1 : l, p = function(m) {
    var x = o[m];
    if (x == null) return 1;
    var _ = x, P, A = () => (P === void 0 && (P = r(x, m)), P);
    if (m === 0) {
      var O = e * (_.coordinate - e * A() / 2 - u);
      o[m] = _ = Fe(Fe({}, _), {}, { tickCoord: O < 0 ? _.coordinate - O * e : _.coordinate });
    } else o[m] = _ = Fe(Fe({}, _), {}, { tickCoord: _.coordinate });
    _.tickCoord != null && Pi(e, _.tickCoord, A, u, s) && (u = _.tickCoord + e * (A() / 2 + i), o[m] = Fe(Fe({}, _), {}, { isShow: !0 }));
  }, y = 0; y < h; y++) p(y);
  return o;
}
function af(e, t, r) {
  var { tick: n, ticks: i, viewBox: a, minTickGap: o, orientation: l, interval: u, tickFormatter: s, unit: c, angle: f } = e;
  if (!i || !i.length || !n) return [];
  if (Z(u) || Cn.isSsr) {
    var d;
    return (d = p$(i, Z(u) ? u : 0)) !== null && d !== void 0 ? d : [];
  }
  var h = [], p = l === "top" || l === "bottom" ? "width" : "height", y = c && p === "width" ? oi(c, {
    fontSize: t,
    letterSpacing: r
  }) : {
    width: 0,
    height: 0
  }, g = (A, O) => {
    var j = typeof s == "function" ? s(A.value, O) : A.value;
    return p === "width" ? v$(oi(j, {
      fontSize: t,
      letterSpacing: r
    }), y, f) : oi(j, {
      fontSize: t,
      letterSpacing: r
    })[p];
  }, m = i[0], x = i[1], _ = i.length >= 2 && m != null && x != null ? Ne(x.coordinate - m.coordinate) : 1, P = h$(a, _, p);
  return u === "equidistantPreserveStart" ? m$(_, P, g, i, o) : u === "equidistantPreserveEnd" ? y$(_, P, g, i, o) : (u === "preserveStart" || u === "preserveStartEnd" ? h = _$(_, P, g, i, o, u === "preserveStartEnd") : h = x$(_, P, g, i, o), h.filter((A) => A.isShow));
}
var P$ = (e) => {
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
}, O$ = {
  xAxis: {},
  yAxis: {}
}, Ab = qe({
  name: "renderedTicks",
  initialState: O$,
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
}), { setRenderedTicks: A$, removeRenderedTicks: S$ } = Ab.actions, E$ = Ab.reducer, k$ = [
  "axisLine",
  "width",
  "height",
  "className",
  "hide",
  "ticks",
  "axisType",
  "axisId"
];
function j$(e, t) {
  if (e == null) return {};
  var r, n, i = C$(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function C$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function Hr() {
  return Hr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Hr.apply(null, arguments);
}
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
function _e(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Qh(Object(r), !0).forEach(function(n) {
      I$(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Qh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function I$(e, t, r) {
  return (t = M$(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function M$(e) {
  var t = T$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function T$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Xt = {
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
  zIndex: ge.axis
};
function D$(e) {
  var { x: t, y: r, width: n, height: i, orientation: a, mirror: o, axisLine: l, otherSvgProps: u } = e;
  if (!l) return null;
  var s = _e(_e(_e({}, u), he(l)), {}, { fill: "none" });
  if (a === "top" || a === "bottom") {
    var c = +(a === "top" && !o || a === "bottom" && o);
    s = _e(_e({}, s), {}, {
      x1: t,
      y1: r + c * i,
      x2: t + n,
      y2: r + c * i
    });
  } else {
    var f = +(a === "left" && !o || a === "right" && o);
    s = _e(_e({}, s), {}, {
      x1: t + f * n,
      y1: r,
      x2: t + f * n,
      y2: r + i
    });
  }
  return /* @__PURE__ */ v.createElement("line", Hr({}, s, { className: ne("recharts-cartesian-axis-line", (0, Br.default)(l, "className")) }));
}
function N$(e, t, r, n, i, a, o, l, u) {
  var s, c, f, d, h, p, y = l ? -1 : 1, g = e.tickSize || o, m = Z(e.tickCoord) ? e.tickCoord : e.coordinate;
  switch (a) {
    case "top":
      s = c = e.coordinate, d = r + +!l * i, f = d - y * g, p = f - y * u, h = m;
      break;
    case "left":
      f = d = e.coordinate, c = t + +!l * n, s = c - y * g, h = s - y * u, p = m;
      break;
    case "right":
      f = d = e.coordinate, c = t + +l * n, s = c + y * g, h = s + y * u, p = m;
      break;
    default:
      s = c = e.coordinate, d = r + +l * i, f = d + y * g, p = f + y * u, h = m;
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
      x: h,
      y: p
    }
  };
}
function $$(e, t) {
  switch (e) {
    case "left":
      return t ? "start" : "end";
    case "right":
      return t ? "end" : "start";
    default:
      return "middle";
  }
}
function L$(e, t) {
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
function R$(e) {
  var { option: t, tickProps: r, value: n } = e, i, a = ne(r.className, "recharts-cartesian-axis-tick-value");
  if (/* @__PURE__ */ v.isValidElement(t)) i = /* @__PURE__ */ v.cloneElement(t, _e(_e({}, r), {}, { className: a }));
  else if (typeof t == "function") i = t(_e(_e({}, r), {}, { className: a }));
  else {
    var o = "recharts-cartesian-axis-tick-value";
    typeof t != "boolean" && (o = ne(o, _l(t))), i = /* @__PURE__ */ v.createElement(zn, Hr({}, r, { className: o }), n);
  }
  return i;
}
function B$(e) {
  var { ticks: t, axisType: r, axisId: n } = e, i = de();
  return (0, v.useEffect)(() => n == null || r == null ? Ot : (i(A$({
    ticks: t.map((a) => ({
      value: a.value,
      coordinate: a.coordinate,
      offset: a.offset,
      index: a.index
    })),
    axisId: n,
    axisType: r
  })), () => {
    i(S$({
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
var z$ = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { ticks: r = [], tick: n, tickLine: i, stroke: a, tickFormatter: o, unit: l, padding: u, tickTextProps: s, orientation: c, mirror: f, x: d, y: h, width: p, height: y, tickSize: g, tickMargin: m, fontSize: x, letterSpacing: _, getTicksConfig: P, events: A, axisType: O, axisId: j } = e, M = af(_e(_e({}, P), {}, { ticks: r }), x, _), T = he(P), F = Zt(n), D = Y0(T.textAnchor) ? T.textAnchor : $$(c, f), L = L$(c, f), $ = {};
  typeof i == "object" && ($ = i);
  var W = _e(_e({}, T), {}, { fill: "none" }, $), N = M.map((b) => _e({ entry: b }, N$(b, d, h, p, y, c, g, f, m))), U = N.map((b) => {
    var { entry: w, line: E } = b;
    return /* @__PURE__ */ v.createElement(fe, {
      className: "recharts-cartesian-axis-tick",
      key: "tick-".concat(w.value, "-").concat(w.coordinate, "-").concat(w.tickCoord)
    }, i && /* @__PURE__ */ v.createElement("line", Hr({}, W, E, { className: ne("recharts-cartesian-axis-tick-line", (0, Br.default)(i, "className")) })));
  }), K = N.map((b, w) => {
    var E, S, { entry: C, tick: k } = b, R = _e(_e({}, _e(_e(_e(_e({ verticalAnchor: L }, T), {}, {
      textAnchor: D,
      stroke: "none",
      fill: a
    }, k), {}, {
      index: w,
      payload: C,
      visibleTicksCount: M.length,
      tickFormatter: o,
      padding: u
    }, s), {}, { angle: (E = (S = s?.angle) !== null && S !== void 0 ? S : T.angle) !== null && E !== void 0 ? E : 0 })), F);
    return /* @__PURE__ */ v.createElement(fe, Hr({
      className: "recharts-cartesian-axis-tick-label",
      key: "tick-label-".concat(C.value, "-").concat(C.coordinate, "-").concat(C.tickCoord)
    }, Vr(A, C, w)), n && /* @__PURE__ */ v.createElement(R$, {
      option: n,
      tickProps: R,
      value: "".concat(typeof o == "function" ? o(C.value, w) : C.value).concat(l || "")
    }));
  });
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-axis-ticks recharts-".concat(O, "-ticks") }, /* @__PURE__ */ v.createElement(B$, {
    ticks: M,
    axisId: j,
    axisType: O
  }), K.length > 0 && /* @__PURE__ */ v.createElement(Te, { zIndex: ge.label }, /* @__PURE__ */ v.createElement("g", {
    className: "recharts-cartesian-axis-tick-labels recharts-".concat(O, "-tick-labels"),
    ref: t
  }, K)), U.length > 0 && /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-axis-tick-lines recharts-".concat(O, "-tick-lines") }, U));
}), F$ = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { axisLine: r, width: n, height: i, className: a, hide: o, ticks: l, axisType: u, axisId: s } = e, c = j$(e, k$), [f, d] = (0, v.useState)(""), [h, p] = (0, v.useState)(""), y = (0, v.useRef)(null);
  (0, v.useImperativeHandle)(t, () => ({ getCalculatedWidth: () => {
    var m;
    return P$({
      ticks: y.current,
      label: (m = e.labelRef) === null || m === void 0 ? void 0 : m.current,
      labelGapWithTick: 5,
      tickSize: e.tickSize,
      tickMargin: e.tickMargin
    });
  } }));
  var g = (0, v.useCallback)((m) => {
    if (m) {
      var x = m.getElementsByClassName("recharts-cartesian-axis-tick-value");
      y.current = x;
      var _ = x[0];
      if (_) {
        var P = window.getComputedStyle(_), A = P.fontSize, O = P.letterSpacing;
        (A !== f || O !== h) && (d(A), p(O));
      }
    }
  }, [f, h]);
  return o || n != null && n <= 0 || i != null && i <= 0 ? null : /* @__PURE__ */ v.createElement(Te, { zIndex: e.zIndex }, /* @__PURE__ */ v.createElement(fe, { className: ne("recharts-cartesian-axis", a) }, /* @__PURE__ */ v.createElement(D$, {
    x: e.x,
    y: e.y,
    width: n,
    height: i,
    orientation: e.orientation,
    mirror: e.mirror,
    axisLine: r,
    otherSvgProps: he(e)
  }), /* @__PURE__ */ v.createElement(z$, {
    ref: g,
    axisType: u,
    events: c,
    fontSize: f,
    getTicksConfig: e,
    height: e.height,
    letterSpacing: h,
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
  }), /* @__PURE__ */ v.createElement(HI, {
    x: e.x,
    y: e.y,
    width: e.width,
    height: e.height,
    lowerWidth: e.width,
    upperWidth: e.width
  }, /* @__PURE__ */ v.createElement(eM, {
    label: e.label,
    labelRef: e.labelRef
  }), e.children)));
}), of = /* @__PURE__ */ v.forwardRef((e, t) => {
  var r = me(e, Xt);
  return /* @__PURE__ */ v.createElement(F$, Hr({}, r, { ref: t }));
});
of.displayName = "CartesianAxis";
var K$ = [
  "x1",
  "y1",
  "x2",
  "y2",
  "key"
], W$ = ["offset"], U$ = ["xAxisId", "yAxisId"], q$ = ["xAxisId", "yAxisId"];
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
function Ke(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Jh(Object(r), !0).forEach(function(n) {
      H$(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Jh(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function H$(e, t, r) {
  return (t = V$(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function V$(e) {
  var t = Y$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function Y$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Dr() {
  return Dr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Dr.apply(null, arguments);
}
function bo(e, t) {
  if (e == null) return {};
  var r, n, i = G$(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function G$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var X$ = (e) => {
  var { fill: t } = e;
  if (!t || t === "none") return null;
  var { fillOpacity: r, x: n, y: i, width: a, height: o, ry: l } = e;
  return /* @__PURE__ */ v.createElement("rect", {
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
function Sb(e) {
  var { option: t, lineItemProps: r } = e, n;
  if (/* @__PURE__ */ v.isValidElement(t)) n = /* @__PURE__ */ v.cloneElement(t, r);
  else if (typeof t == "function") n = t(r);
  else {
    var i, { x1: a, y1: o, x2: l, y2: u, key: s } = r, c = (i = he(bo(r, K$))) !== null && i !== void 0 ? i : {}, { offset: f } = c, d = bo(c, W$);
    n = /* @__PURE__ */ v.createElement("line", Dr({}, d, {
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
function Z$(e) {
  var { x: t, width: r, horizontal: n = !0, horizontalPoints: i } = e;
  if (!n || !i || !i.length) return null;
  var { xAxisId: a, yAxisId: o } = e, l = bo(e, U$), u = i.map((s, c) => {
    var f = Ke(Ke({}, l), {}, {
      x1: t,
      y1: s,
      x2: t + r,
      y2: s,
      key: "line-".concat(c),
      index: c
    });
    return /* @__PURE__ */ v.createElement(Sb, {
      key: "line-".concat(c),
      option: n,
      lineItemProps: f
    });
  });
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-grid-horizontal" }, u);
}
function Q$(e) {
  var { y: t, height: r, vertical: n = !0, verticalPoints: i } = e;
  if (!n || !i || !i.length) return null;
  var { xAxisId: a, yAxisId: o } = e, l = bo(e, q$), u = i.map((s, c) => {
    var f = Ke(Ke({}, l), {}, {
      x1: s,
      y1: t,
      x2: s,
      y2: t + r,
      key: "line-".concat(c),
      index: c
    });
    return /* @__PURE__ */ v.createElement(Sb, {
      option: n,
      lineItemProps: f,
      key: "line-".concat(c)
    });
  });
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-grid-vertical" }, u);
}
function J$(e) {
  var { horizontalFill: t, fillOpacity: r, x: n, y: i, width: a, height: o, horizontalPoints: l, horizontal: u = !0 } = e;
  if (!u || !t || !t.length || l == null) return null;
  var s = l.map((f) => Math.round(f + i - i)).sort((f, d) => f - d);
  i !== s[0] && s.unshift(0);
  var c = s.map((f, d) => {
    var h = s[d + 1], p = h == null ? i + o - f : h - f;
    if (p <= 0) return null;
    var y = d % t.length;
    return /* @__PURE__ */ v.createElement("rect", {
      key: "react-".concat(d),
      y: f,
      x: n,
      height: p,
      width: a,
      stroke: "none",
      fill: t[y],
      fillOpacity: r,
      className: "recharts-cartesian-grid-bg"
    });
  });
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-gridstripes-horizontal" }, c);
}
function eL(e) {
  var { vertical: t = !0, verticalFill: r, fillOpacity: n, x: i, y: a, width: o, height: l, verticalPoints: u } = e;
  if (!t || !r || !r.length) return null;
  var s = u.map((f) => Math.round(f + i - i)).sort((f, d) => f - d);
  i !== s[0] && s.unshift(0);
  var c = s.map((f, d) => {
    var h = s[d + 1], p = h == null ? i + o - f : h - f;
    if (p <= 0) return null;
    var y = d % r.length;
    return /* @__PURE__ */ v.createElement("rect", {
      key: "react-".concat(d),
      x: f,
      y: a,
      width: p,
      height: l,
      stroke: "none",
      fill: r[y],
      fillOpacity: n,
      className: "recharts-cartesian-grid-bg"
    });
  });
  return /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-gridstripes-vertical" }, c);
}
var tL = (e, t) => {
  var { xAxis: r, width: n, height: i, offset: a } = e;
  return Gm(af(Ke(Ke(Ke({}, Xt), r), {}, {
    ticks: Xm(r, !0),
    viewBox: {
      x: 0,
      y: 0,
      width: n,
      height: i
    }
  })), a.left, a.left + a.width, t);
}, rL = (e, t) => {
  var { yAxis: r, width: n, height: i, offset: a } = e;
  return Gm(af(Ke(Ke(Ke({}, Xt), r), {}, {
    ticks: Xm(r, !0),
    viewBox: {
      x: 0,
      y: 0,
      width: n,
      height: i
    }
  })), a.top, a.top + a.height, t);
}, nL = {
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
  zIndex: ge.grid
};
function iL(e) {
  var t = Ds(), r = Ns(), n = ny(), i = Ke(Ke({}, me(e, nL)), {}, {
    x: Z(e.x) ? e.x : n.left,
    y: Z(e.y) ? e.y : n.top,
    width: Z(e.width) ? e.width : n.width,
    height: Z(e.height) ? e.height : n.height
  }), { xAxisId: a, yAxisId: o, x: l, y: u, width: s, height: c, syncWithTicks: f, horizontalValues: d, verticalValues: h } = i, p = Se(), y = G((T) => zv(T, "xAxis", a, p)), g = G((T) => zv(T, "yAxis", o, p));
  if (!Nt(s) || !Nt(c) || !Z(l) || !Z(u)) return null;
  var m = i.verticalCoordinatesGenerator || tL, x = i.horizontalCoordinatesGenerator || rL, { horizontalPoints: _, verticalPoints: P } = i;
  if ((!_ || !_.length) && typeof x == "function") {
    var A = d && d.length, O = x({
      yAxis: g ? Ke(Ke({}, g), {}, { ticks: A ? d : g.ticks }) : void 0,
      width: t ?? s,
      height: r ?? c,
      offset: n
    }, A ? !0 : f);
    za(Array.isArray(O), "horizontalCoordinatesGenerator should return Array but instead it returned [".concat(typeof O, "]")), Array.isArray(O) && (_ = O);
  }
  if ((!P || !P.length) && typeof m == "function") {
    var j = h && h.length, M = m({
      xAxis: y ? Ke(Ke({}, y), {}, { ticks: j ? h : y.ticks }) : void 0,
      width: t ?? s,
      height: r ?? c,
      offset: n
    }, j ? !0 : f);
    za(Array.isArray(M), "verticalCoordinatesGenerator should return Array but instead it returned [".concat(typeof M, "]")), Array.isArray(M) && (P = M);
  }
  return /* @__PURE__ */ v.createElement(Te, { zIndex: i.zIndex }, /* @__PURE__ */ v.createElement("g", { className: "recharts-cartesian-grid" }, /* @__PURE__ */ v.createElement(X$, {
    fill: i.fill,
    fillOpacity: i.fillOpacity,
    x: i.x,
    y: i.y,
    width: i.width,
    height: i.height,
    ry: i.ry
  }), /* @__PURE__ */ v.createElement(J$, Dr({}, i, { horizontalPoints: _ })), /* @__PURE__ */ v.createElement(eL, Dr({}, i, { verticalPoints: P })), /* @__PURE__ */ v.createElement(Z$, Dr({}, i, {
    offset: n,
    horizontalPoints: _,
    xAxis: y,
    yAxis: g
  })), /* @__PURE__ */ v.createElement(Q$, Dr({}, i, {
    offset: n,
    verticalPoints: P,
    xAxis: y,
    yAxis: g
  }))));
}
iL.displayName = "CartesianGrid";
var Eb = qe({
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
}), { addErrorBar: NF, replaceErrorBar: $F, removeErrorBar: LF } = Eb.actions, aL = Eb.reducer, oL = ["children"];
function lL(e, t) {
  if (e == null) return {};
  var r, n, i = uL(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function uL(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var sL = /* @__PURE__ */ (0, v.createContext)({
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
function kb(e) {
  var { children: t } = e, r = lL(e, oL);
  return /* @__PURE__ */ v.createElement(sL.Provider, { value: r }, t);
}
function Al(e, t) {
  var r, n, i = G((u) => ar(u, e)), a = G((u) => or(u, t)), o = (r = i?.allowDataOverflow) !== null && r !== void 0 ? r : Ee.allowDataOverflow, l = (n = a?.allowDataOverflow) !== null && n !== void 0 ? n : ke.allowDataOverflow;
  return {
    needClip: o || l,
    needClipX: o,
    needClipY: l
  };
}
function lf(e) {
  var { xAxisId: t, yAxisId: r, clipPathId: n } = e, i = Ol(), { needClipX: a, needClipY: o, needClip: l } = Al(t, r);
  if (!l || !i) return null;
  var { x: u, y: s, width: c, height: f } = i;
  return /* @__PURE__ */ v.createElement("clipPath", { id: "clipPath-".concat(n) }, /* @__PURE__ */ v.createElement("rect", {
    x: a ? u : u - c / 2,
    y: o ? s : s - f / 2,
    width: a ? c : c * 2,
    height: o ? f : f * 2
  }));
}
var jb = (e, t, r, n) => Bt(e, "xAxis", t, n), Cb = (e, t, r, n) => Rt(e, "xAxis", t, n), Ib = (e, t, r, n) => Bt(e, "yAxis", r, n), Mb = (e, t, r, n) => Rt(e, "yAxis", r, n), cL = I([
  ae,
  jb,
  Ib,
  Cb,
  Mb
], (e, t, r, n, i) => ft(e, "xAxis") ? $t(t, n, !1) : $t(r, i, !1)), fL = (e, t, r, n, i) => i;
function dL(e) {
  return e.type === "line";
}
var vL = I([Ri, fL], (e, t) => e.filter(dL).find((r) => r.id === t)), hL = I([
  ae,
  jb,
  Ib,
  Cb,
  Mb,
  vL,
  cL,
  Ci
], (e, t, r, n, i, a, o, l) => {
  var { chartData: u, dataStartIndex: s, dataEndIndex: c } = l;
  if (!(a == null || t == null || r == null || n == null || i == null || n.length === 0 || i.length === 0 || o == null || e !== "horizontal" && e !== "vertical")) {
    var { dataKey: f, data: d } = a, h;
    if (d != null && d.length > 0 ? h = d : h = u?.slice(s, c + 1), h != null)
      return DL({
        layout: e,
        xAxis: t,
        yAxis: r,
        xAxisTicks: n,
        yAxisTicks: i,
        dataKey: f,
        bandSize: o,
        displayedData: h
      });
  }
});
function Tb(e) {
  var t = Zt(e), r = 3, n = 2;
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
var pL = ["id"], mL = [
  "type",
  "layout",
  "connectNulls",
  "needClip",
  "shape"
], yL = [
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
function Oi() {
  return Oi = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Oi.apply(null, arguments);
}
function ep(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function jt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ep(Object(r), !0).forEach(function(n) {
      gL(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ep(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function gL(e, t, r) {
  return (t = bL(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function bL(e) {
  var t = wL(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function wL(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function uf(e, t) {
  if (e == null) return {};
  var r, n, i = xL(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function xL(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var _L = (e) => {
  var { dataKey: t, name: r, stroke: n, legendType: i, hide: a } = e;
  return [{
    inactive: a,
    dataKey: t,
    type: i,
    color: n,
    value: zt(r, t),
    payload: e
  }];
}, PL = /* @__PURE__ */ v.memo((e) => {
  var { dataKey: t, data: r, stroke: n, strokeWidth: i, fill: a, name: o, hide: l, unit: u, tooltipType: s, id: c } = e, f = {
    dataDefinedOnItem: r,
    getPosition: Ot,
    settings: {
      stroke: n,
      strokeWidth: i,
      fill: a,
      dataKey: t,
      nameKey: void 0,
      name: zt(o, t),
      hide: l,
      type: s,
      color: n,
      unit: u,
      graphicalItemId: c
    }
  };
  return /* @__PURE__ */ v.createElement(Hi, { tooltipEntrySettings: f });
}), Db = (e, t) => "".concat(t, "px ").concat(e, "px");
function OL(e, t) {
  for (var r = e.length % 2 !== 0 ? [...e, 0] : e, n = [], i = 0; i < t; ++i) n.push(...r);
  return n;
}
var AL = (e, t, r) => {
  var n = r.reduce((d, h) => d + h, 0);
  if (!n) return Db(t, e);
  for (var i = Math.floor(e / n), a = e % n, o = [], l = 0, u = 0; l < r.length; u += (s = r[l]) !== null && s !== void 0 ? s : 0, ++l) {
    var s, c = r[l];
    if (c != null && u + c > a) {
      o = [...r.slice(0, l), a - u];
      break;
    }
  }
  var f = o.length % 2 === 0 ? [0, t] : [t];
  return [
    ...OL(r, i),
    ...o,
    ...f
  ].map((d) => "".concat(d, "px")).join(", ");
};
function SL(e) {
  var { clipPathId: t, points: r, props: n } = e, { dot: i, dataKey: a, needClip: o } = n, { id: l } = n, u = he(uf(n, pL));
  return /* @__PURE__ */ v.createElement(rf, {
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
function EL(e) {
  var { showLabels: t, children: r, points: n } = e, i = (0, v.useMemo)(() => n?.map((a) => {
    var o, l, u = {
      x: (o = a.x) !== null && o !== void 0 ? o : 0,
      y: (l = a.y) !== null && l !== void 0 ? l : 0,
      width: 0,
      lowerWidth: 0,
      upperWidth: 0,
      height: 0
    };
    return jt(jt({}, u), {}, {
      value: a.value,
      payload: a.payload,
      viewBox: u,
      parentViewBox: void 0,
      fill: void 0
    });
  }), [n]);
  return /* @__PURE__ */ v.createElement(gl, { value: t ? i : void 0 }, r);
}
function tp(e) {
  var { clipPathId: t, pathRef: r, points: n, strokeDasharray: i, props: a } = e, { type: o, layout: l, connectNulls: u, needClip: s, shape: c } = a, f = jt(jt({}, Oe(uf(a, mL))), {}, {
    fill: "none",
    className: "recharts-line-curve",
    clipPath: s ? "url(#clipPath-".concat(t, ")") : void 0,
    points: n,
    type: o,
    layout: l,
    connectNulls: u,
    strokeDasharray: i ?? a.strokeDasharray
  });
  return /* @__PURE__ */ v.createElement(v.Fragment, null, n?.length > 1 && /* @__PURE__ */ v.createElement(Xc, Oi({
    shapeType: "curve",
    option: c
  }, f, { pathRef: r })), /* @__PURE__ */ v.createElement(SL, {
    points: n,
    clipPathId: t,
    props: a
  }));
}
function kL(e) {
  try {
    return e && e.getTotalLength && e.getTotalLength() || 0;
  } catch {
    return 0;
  }
}
function jL(e) {
  var { clipPathId: t, props: r, pathRef: n, previousPointsRef: i, longestAnimatedLengthRef: a } = e, { points: o, strokeDasharray: l, isAnimationActive: u, animationBegin: s, animationDuration: c, animationEasing: f, animateNewValues: d, width: h, height: p, onAnimationEnd: y, onAnimationStart: g } = r, m = i.current, x = Xr(o, "recharts-line-"), _ = (0, v.useRef)(x), [P, A] = (0, v.useState)(!1), O = !P, j = (0, v.useCallback)(() => {
    typeof y == "function" && y(), A(!1);
  }, [y]), M = (0, v.useCallback)(() => {
    typeof g == "function" && g(), A(!0);
  }, [g]), T = kL(n.current), F = (0, v.useRef)(0);
  _.current !== x && (F.current = a.current, _.current = x);
  var D = F.current;
  return /* @__PURE__ */ v.createElement(EL, {
    points: o,
    showLabels: O
  }, r.children, /* @__PURE__ */ v.createElement(Gr, {
    animationId: x,
    begin: s,
    duration: c,
    isActive: u,
    easing: f,
    onAnimationEnd: j,
    onAnimationStart: M,
    key: x
  }, (L) => {
    var $ = le(D, T + D, L), W = Math.min($, T), N;
    if (u ? l ? N = AL(W, T, "".concat(l).split(/[,\s]+/gim).map((b) => parseFloat(b))) : N = Db(T, W) : N = l == null ? void 0 : String(l), L > 0 && T > 0 && (i.current = o, a.current = Math.max(a.current, W)), m) {
      var U = m.length / o.length, K = L === 1 ? o : o.map((b, w) => {
        var E = Math.floor(w * U);
        if (m[E]) {
          var S = m[E];
          return jt(jt({}, b), {}, {
            x: le(S.x, b.x, L),
            y: le(S.y, b.y, L)
          });
        }
        return d ? jt(jt({}, b), {}, {
          x: le(h * 2, b.x, L),
          y: le(p / 2, b.y, L)
        }) : jt(jt({}, b), {}, {
          x: b.x,
          y: b.y
        });
      });
      return i.current = K, /* @__PURE__ */ v.createElement(tp, {
        props: r,
        points: K,
        clipPathId: t,
        pathRef: n,
        strokeDasharray: N
      });
    }
    return /* @__PURE__ */ v.createElement(tp, {
      props: r,
      points: o,
      clipPathId: t,
      pathRef: n,
      strokeDasharray: N
    });
  }), /* @__PURE__ */ v.createElement(qi, { label: r.label }));
}
function CL(e) {
  var { clipPathId: t, props: r } = e, n = (0, v.useRef)(null), i = (0, v.useRef)(0), a = (0, v.useRef)(null);
  return /* @__PURE__ */ v.createElement(jL, {
    props: r,
    clipPathId: t,
    previousPointsRef: n,
    longestAnimatedLengthRef: i,
    pathRef: a
  });
}
var IL = (e, t) => {
  var r, n;
  return {
    x: (r = e.x) !== null && r !== void 0 ? r : void 0,
    y: (n = e.y) !== null && n !== void 0 ? n : void 0,
    value: e.value,
    errorVal: ue(e.payload, t)
  };
}, ML = class extends v.Component {
  render() {
    var { hide: e, dot: t, points: r, className: n, xAxisId: i, yAxisId: a, top: o, left: l, width: u, height: s, id: c, needClip: f, zIndex: d } = this.props;
    if (e) return null;
    var h = ne("recharts-line", n), p = c, { r: y, strokeWidth: g } = Tb(t), m = Gc(t), x = y * 2 + g, _ = f ? "url(#clipPath-".concat(m ? "" : "dots-").concat(p, ")") : void 0;
    return /* @__PURE__ */ v.createElement(Te, { zIndex: d }, /* @__PURE__ */ v.createElement(fe, { className: h }, f && /* @__PURE__ */ v.createElement("defs", null, /* @__PURE__ */ v.createElement(lf, {
      clipPathId: p,
      xAxisId: i,
      yAxisId: a
    }), !m && /* @__PURE__ */ v.createElement("clipPath", { id: "clipPath-dots-".concat(p) }, /* @__PURE__ */ v.createElement("rect", {
      x: l - x / 2,
      y: o - x / 2,
      width: u + x,
      height: s + x
    }))), /* @__PURE__ */ v.createElement(kb, {
      xAxisId: i,
      yAxisId: a,
      data: r,
      dataPointFormatter: IL,
      errorBarOffset: 0
    }, /* @__PURE__ */ v.createElement(CL, {
      props: this.props,
      clipPathId: p
    }))), /* @__PURE__ */ v.createElement(yo, {
      activeDot: this.props.activeDot,
      points: r,
      mainColor: this.props.stroke,
      itemDataKey: this.props.dataKey,
      clipPath: _
    }));
  }
}, Nb = {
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
  zIndex: ge.line,
  type: "linear"
};
function TL(e) {
  var t = me(e, Nb), { activeDot: r, animateNewValues: n, animationBegin: i, animationDuration: a, animationEasing: o, connectNulls: l, dot: u, hide: s, isAnimationActive: c, label: f, legendType: d, xAxisId: h, yAxisId: p, id: y } = t, g = uf(t, yL), { needClip: m } = Al(h, p), x = Ol(), _ = xr(), P = Se(), A = G((F) => hL(F, h, p, P, y));
  if (_ !== "horizontal" && _ !== "vertical" || A == null || x == null) return null;
  var { height: O, width: j, x: M, y: T } = x;
  return /* @__PURE__ */ v.createElement(ML, Oi({}, g, {
    id: y,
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
    xAxisId: h,
    yAxisId: p,
    points: A,
    layout: _,
    height: O,
    width: j,
    left: M,
    top: T,
    needClip: m
  }));
}
function DL(e) {
  var { layout: t, xAxis: r, yAxis: n, xAxisTicks: i, yAxisTicks: a, dataKey: o, bandSize: l, displayedData: u } = e;
  return u.map((s, c) => {
    var f = ue(s, o);
    if (t === "horizontal") {
      var d = Ba({
        axis: r,
        ticks: i,
        bandSize: l,
        entry: s,
        index: c
      }), h = ve(f) ? null : n.scale.map(f);
      return {
        x: d,
        y: h ?? null,
        value: f,
        payload: s
      };
    }
    var p = ve(f) ? null : r.scale.map(f), y = Ba({
      axis: n,
      ticks: a,
      bandSize: l,
      entry: s,
      index: c
    });
    return p == null || y == null ? null : {
      x: p,
      y,
      value: f,
      payload: s
    };
  }).filter(Boolean);
}
function NL(e) {
  var t = me(e, Nb), r = Se();
  return /* @__PURE__ */ v.createElement(Vi, {
    id: t.id,
    type: "line"
  }, (n) => /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ef, { legendPayload: _L(t) }), /* @__PURE__ */ v.createElement(PL, {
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
  }), /* @__PURE__ */ v.createElement(tf, {
    type: "line",
    id: n,
    data: t.data,
    xAxisId: t.xAxisId,
    yAxisId: t.yAxisId,
    zAxisId: 0,
    dataKey: t.dataKey,
    hide: t.hide,
    isPanorama: r
  }), /* @__PURE__ */ v.createElement(TL, Oi({}, t, { id: n }))));
}
var $L = /* @__PURE__ */ v.memo(NL, Yr);
$L.displayName = "Line";
function Kt(e, t) {
  var r, n;
  return (r = (n = e.graphicalItems.cartesianItems.find((i) => i.id === t)) === null || n === void 0 ? void 0 : n.xAxisId) !== null && r !== void 0 ? r : 0;
}
function Wt(e, t) {
  var r, n;
  return (r = (n = e.graphicalItems.cartesianItems.find((i) => i.id === t)) === null || n === void 0 ? void 0 : n.yAxisId) !== null && r !== void 0 ? r : 0;
}
var $b = (e, t, r) => Bt(e, "xAxis", Kt(e, t), r), Lb = (e, t, r) => Rt(e, "xAxis", Kt(e, t), r), Rb = (e, t, r) => Bt(e, "yAxis", Wt(e, t), r), Bb = (e, t, r) => Rt(e, "yAxis", Wt(e, t), r), LL = I([
  ae,
  $b,
  Rb,
  Lb,
  Bb
], (e, t, r, n, i) => ft(e, "xAxis") ? $t(t, n, !1) : $t(r, i, !1)), RL = (e, t) => t, zb = I([Ri, RL], (e, t) => e.filter((r) => r.type === "area").find((r) => r.id === t)), Fb = (e) => ft(ae(e), "xAxis") ? "yAxis" : "xAxis", BL = (e, t) => Fb(e) === "yAxis" ? Wt(e, t) : Kt(e, t), zL = (e, t, r) => uo(e, Fb(e), BL(e, t), r), FL = I([zb, zL], (e, t) => {
  var r;
  if (!(e == null || t == null)) {
    var { stackId: n } = e, i = Jo(e);
    if (!(n == null || i == null)) {
      var a = (r = t[n]) === null || r === void 0 ? void 0 : r.stackedData, o = a?.find((l) => l.key === i);
      if (o != null)
        return o.map((l) => [l[0], l[1]]);
    }
  }
}), KL = I([
  ae,
  $b,
  Rb,
  Lb,
  Bb,
  FL,
  Ey,
  LL,
  zb,
  cS
], (e, t, r, n, i, a, o, l, u, s) => {
  var { chartData: c, dataStartIndex: f, dataEndIndex: d } = o;
  if (!(u == null || e !== "horizontal" && e !== "vertical" || t == null || r == null || n == null || i == null || n.length === 0 || i.length === 0 || l == null)) {
    var { data: h } = u, p;
    if (h && h.length > 0 ? p = h : p = c?.slice(f, d + 1), p != null)
      return uR({
        layout: e,
        xAxis: t,
        yAxis: r,
        xAxisTicks: n,
        yAxisTicks: i,
        dataStartIndex: f,
        areaSettings: u,
        stackedData: a,
        displayedData: p,
        chartBaseValue: s,
        bandSize: l
      });
  }
}), WL = ["id"], UL = [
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
function Lr() {
  return Lr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Lr.apply(null, arguments);
}
function Kb(e, t) {
  if (e == null) return {};
  var r, n, i = qL(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function qL(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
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
function pn(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? rp(Object(r), !0).forEach(function(n) {
      HL(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : rp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function HL(e, t, r) {
  return (t = VL(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function VL(e) {
  var t = YL(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function YL(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function wo(e, t) {
  return e && e !== "none" ? e : t;
}
var GL = (e) => {
  var { dataKey: t, name: r, stroke: n, fill: i, legendType: a, hide: o } = e;
  return [{
    inactive: o,
    dataKey: t,
    type: a,
    color: wo(n, i),
    value: zt(r, t),
    payload: e
  }];
}, XL = /* @__PURE__ */ v.memo((e) => {
  var { dataKey: t, data: r, stroke: n, strokeWidth: i, fill: a, name: o, hide: l, unit: u, tooltipType: s, id: c } = e, f = {
    dataDefinedOnItem: r,
    getPosition: Ot,
    settings: {
      stroke: n,
      strokeWidth: i,
      fill: a,
      dataKey: t,
      nameKey: void 0,
      name: zt(o, t),
      hide: l,
      type: s,
      color: wo(n, a),
      unit: u,
      graphicalItemId: c
    }
  };
  return /* @__PURE__ */ v.createElement(Hi, { tooltipEntrySettings: f });
});
function ZL(e) {
  var { clipPathId: t, points: r, props: n } = e, { needClip: i, dot: a, dataKey: o } = n, l = he(n);
  return /* @__PURE__ */ v.createElement(rf, {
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
function QL(e) {
  var { showLabels: t, children: r, points: n } = e, i = n.map((a) => {
    var o, l, u = {
      x: (o = a.x) !== null && o !== void 0 ? o : 0,
      y: (l = a.y) !== null && l !== void 0 ? l : 0,
      width: 0,
      lowerWidth: 0,
      upperWidth: 0,
      height: 0
    };
    return pn(pn({}, u), {}, {
      value: a.value,
      payload: a.payload,
      parentViewBox: void 0,
      viewBox: u,
      fill: void 0
    });
  });
  return /* @__PURE__ */ v.createElement(gl, { value: t ? i : void 0 }, r);
}
function np(e) {
  var { points: t, baseLine: r, needClip: n, clipPathId: i, props: a } = e, { layout: o, type: l, stroke: u, connectNulls: s, isRange: c } = a, { id: f } = a, d = Kb(a, WL), h = he(d), p = Oe(d);
  return /* @__PURE__ */ v.createElement(v.Fragment, null, t?.length > 1 && /* @__PURE__ */ v.createElement(fe, { clipPath: n ? "url(#clipPath-".concat(i, ")") : void 0 }, /* @__PURE__ */ v.createElement(yn, Lr({}, p, {
    id: f,
    points: t,
    connectNulls: s,
    type: l,
    baseLine: r,
    layout: o,
    stroke: "none",
    className: "recharts-area-area"
  })), u !== "none" && /* @__PURE__ */ v.createElement(yn, Lr({}, h, {
    className: "recharts-area-curve",
    layout: o,
    type: l,
    connectNulls: s,
    fill: "none",
    points: t
  })), u !== "none" && c && Array.isArray(r) && /* @__PURE__ */ v.createElement(yn, Lr({}, h, {
    className: "recharts-area-curve",
    layout: o,
    type: l,
    connectNulls: s,
    fill: "none",
    points: r
  }))), /* @__PURE__ */ v.createElement(ZL, {
    points: t,
    props: d,
    clipPathId: i
  }));
}
function JL(e) {
  var t, r, { alpha: n, baseLine: i, points: a, strokeWidth: o } = e, l = (t = a[0]) === null || t === void 0 ? void 0 : t.y, u = (r = a[a.length - 1]) === null || r === void 0 ? void 0 : r.y;
  if (!ie(l) || !ie(u)) return null;
  var s = n * Math.abs(l - u), c = Math.max(...a.map((f) => f.x || 0));
  return Z(i) ? c = Math.max(i, c) : i && Array.isArray(i) && i.length && (c = Math.max(...i.map((f) => f.x || 0), c)), Z(c) ? /* @__PURE__ */ v.createElement("rect", {
    x: 0,
    y: l < u ? l : l - s,
    width: c + (o ? parseInt("".concat(o), 10) : 1),
    height: Math.floor(s)
  }) : null;
}
function eR(e) {
  var t, r, { alpha: n, baseLine: i, points: a, strokeWidth: o } = e, l = (t = a[0]) === null || t === void 0 ? void 0 : t.x, u = (r = a[a.length - 1]) === null || r === void 0 ? void 0 : r.x;
  if (!ie(l) || !ie(u)) return null;
  var s = n * Math.abs(l - u), c = Math.max(...a.map((f) => f.y || 0));
  return Z(i) ? c = Math.max(i, c) : i && Array.isArray(i) && i.length && (c = Math.max(...i.map((f) => f.y || 0), c)), Z(c) ? /* @__PURE__ */ v.createElement("rect", {
    x: l < u ? l : l - s,
    y: 0,
    width: s,
    height: Math.floor(c + (o ? parseInt("".concat(o), 10) : 1))
  }) : null;
}
function tR(e) {
  var { alpha: t, layout: r, points: n, baseLine: i, strokeWidth: a } = e;
  return r === "vertical" ? /* @__PURE__ */ v.createElement(JL, {
    alpha: t,
    points: n,
    baseLine: i,
    strokeWidth: a
  }) : /* @__PURE__ */ v.createElement(eR, {
    alpha: t,
    points: n,
    baseLine: i,
    strokeWidth: a
  });
}
function rR(e) {
  var { needClip: t, clipPathId: r, props: n, previousPointsRef: i, previousBaselineRef: a } = e, { points: o, baseLine: l, isAnimationActive: u, animationBegin: s, animationDuration: c, animationEasing: f, onAnimationStart: d, onAnimationEnd: h } = n, p = Xr((0, v.useMemo)(() => ({
    points: o,
    baseLine: l
  }), [o, l]), "recharts-area-"), y = $s(), [g, m] = (0, v.useState)(!1), x = !g, _ = (0, v.useCallback)(() => {
    typeof h == "function" && h(), m(!1);
  }, [h]), P = (0, v.useCallback)(() => {
    typeof d == "function" && d(), m(!0);
  }, [d]);
  if (y == null) return null;
  var A = i.current, O = a.current;
  return /* @__PURE__ */ v.createElement(QL, {
    showLabels: x,
    points: o
  }, n.children, /* @__PURE__ */ v.createElement(Gr, {
    animationId: p,
    begin: s,
    duration: c,
    isActive: u,
    easing: f,
    onAnimationEnd: _,
    onAnimationStart: P,
    key: p
  }, (j) => {
    if (A) {
      var M = A.length / o.length, T = j === 1 ? o : o.map((D, L) => {
        var $ = Math.floor(L * M);
        if (A[$]) {
          var W = A[$];
          return pn(pn({}, D), {}, {
            x: le(W.x, D.x, j),
            y: le(W.y, D.y, j)
          });
        }
        return D;
      }), F;
      return Z(l) ? F = le(O, l, j) : ve(l) || _t(l) ? F = le(O, 0, j) : F = l.map((D, L) => {
        var $ = Math.floor(L * M);
        if (Array.isArray(O) && O[$]) {
          var W = O[$];
          return pn(pn({}, D), {}, {
            x: le(W.x, D.x, j),
            y: le(W.y, D.y, j)
          });
        }
        return D;
      }), j > 0 && (i.current = T, a.current = F), /* @__PURE__ */ v.createElement(np, {
        points: T,
        baseLine: F,
        needClip: t,
        clipPathId: r,
        props: n
      });
    }
    return j > 0 && (i.current = o, a.current = l), /* @__PURE__ */ v.createElement(fe, null, u && /* @__PURE__ */ v.createElement("defs", null, /* @__PURE__ */ v.createElement("clipPath", { id: "animationClipPath-".concat(r) }, /* @__PURE__ */ v.createElement(tR, {
      alpha: j,
      points: o,
      baseLine: l,
      layout: y,
      strokeWidth: n.strokeWidth
    }))), /* @__PURE__ */ v.createElement(fe, { clipPath: "url(#animationClipPath-".concat(r, ")") }, /* @__PURE__ */ v.createElement(np, {
      points: o,
      baseLine: l,
      needClip: t,
      clipPathId: r,
      props: n
    })));
  }), /* @__PURE__ */ v.createElement(qi, { label: n.label }));
}
function nR(e) {
  var { needClip: t, clipPathId: r, props: n } = e, i = (0, v.useRef)(null), a = (0, v.useRef)();
  return /* @__PURE__ */ v.createElement(rR, {
    needClip: t,
    clipPathId: r,
    props: n,
    previousPointsRef: i,
    previousBaselineRef: a
  });
}
var iR = class extends v.PureComponent {
  render() {
    var { hide: e, dot: t, points: r, className: n, top: i, left: a, needClip: o, xAxisId: l, yAxisId: u, width: s, height: c, id: f, baseLine: d, zIndex: h } = this.props;
    if (e) return null;
    var p = ne("recharts-area", n), y = f, { r: g, strokeWidth: m } = Tb(t), x = Gc(t), _ = g * 2 + m, P = o ? "url(#clipPath-".concat(x ? "" : "dots-").concat(y, ")") : void 0;
    return /* @__PURE__ */ v.createElement(Te, { zIndex: h }, /* @__PURE__ */ v.createElement(fe, { className: p }, o && /* @__PURE__ */ v.createElement("defs", null, /* @__PURE__ */ v.createElement(lf, {
      clipPathId: y,
      xAxisId: l,
      yAxisId: u
    }), !x && /* @__PURE__ */ v.createElement("clipPath", { id: "clipPath-dots-".concat(y) }, /* @__PURE__ */ v.createElement("rect", {
      x: a - _ / 2,
      y: i - _ / 2,
      width: s + _,
      height: c + _
    }))), /* @__PURE__ */ v.createElement(nR, {
      needClip: o,
      clipPathId: y,
      props: this.props
    })), /* @__PURE__ */ v.createElement(yo, {
      points: r,
      mainColor: wo(this.props.stroke, this.props.fill),
      itemDataKey: this.props.dataKey,
      activeDot: this.props.activeDot,
      clipPath: P
    }), this.props.isRange && Array.isArray(d) && /* @__PURE__ */ v.createElement(yo, {
      points: d,
      mainColor: wo(this.props.stroke, this.props.fill),
      itemDataKey: this.props.dataKey,
      activeDot: this.props.activeDot,
      clipPath: P
    }));
  }
}, aR = {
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
  zIndex: ge.area
};
function oR(e) {
  var t, { activeDot: r, animationBegin: n, animationDuration: i, animationEasing: a, connectNulls: o, dot: l, fill: u, fillOpacity: s, hide: c, isAnimationActive: f, legendType: d, stroke: h, xAxisId: p, yAxisId: y } = e, g = Kb(e, UL), m = xr(), x = N0(), { needClip: _ } = Al(p, y), P = Se(), { points: A, isRange: O, baseLine: j } = (t = G(($) => KL($, e.id, P))) !== null && t !== void 0 ? t : {}, M = Ol();
  if (m !== "horizontal" && m !== "vertical" || M == null || x !== "AreaChart" && x !== "ComposedChart") return null;
  var { height: T, width: F, x: D, y: L } = M;
  return !A || !A.length ? null : /* @__PURE__ */ v.createElement(iR, Lr({}, g, {
    activeDot: r,
    animationBegin: n,
    animationDuration: i,
    animationEasing: a,
    baseLine: j,
    connectNulls: o,
    dot: l,
    fill: u,
    fillOpacity: s,
    height: T,
    hide: c,
    layout: m,
    isAnimationActive: f,
    isRange: O,
    legendType: d,
    needClip: _,
    points: A,
    stroke: h,
    width: F,
    left: D,
    top: L,
    xAxisId: p,
    yAxisId: y
  }));
}
var lR = (e, t, r, n, i) => {
  var a = r ?? t;
  if (Z(a)) return a;
  var o = e === "horizontal" ? i : n, l = o.scale.domain();
  if (o.type === "number") {
    var u = Math.max(l[0], l[1]), s = Math.min(l[0], l[1]);
    return a === "dataMin" ? s : a === "dataMax" || u < 0 ? u : Math.max(Math.min(l[0], l[1]), 0);
  }
  return a === "dataMin" ? l[0] : a === "dataMax" ? l[1] : l[0];
};
function uR(e) {
  var { areaSettings: { connectNulls: t, baseValue: r, dataKey: n }, stackedData: i, layout: a, chartBaseValue: o, xAxis: l, yAxis: u, displayedData: s, dataStartIndex: c, xAxisTicks: f, yAxisTicks: d, bandSize: h } = e, p = i && i.length, y = lR(a, o, r, l, u), g = a === "horizontal", m = !1, x = s.map((P, A) => {
    var O, j, M, T;
    if (p) T = i[c + A];
    else {
      var F = ue(P, n);
      Array.isArray(F) ? (T = F, m = !0) : T = [y, F];
    }
    var D = (O = (j = T) === null || j === void 0 ? void 0 : j[1]) !== null && O !== void 0 ? O : null, L = D == null || p && !t && ue(P, n) == null;
    if (g) {
      var $;
      return {
        x: Ba({
          axis: l,
          ticks: f,
          bandSize: h,
          entry: P,
          index: A
        }),
        y: L ? null : ($ = u.scale.map(D)) !== null && $ !== void 0 ? $ : null,
        value: T,
        payload: P
      };
    }
    return {
      x: L ? null : (M = l.scale.map(D)) !== null && M !== void 0 ? M : null,
      y: Ba({
        axis: u,
        ticks: d,
        bandSize: h,
        entry: P,
        index: A
      }),
      value: T,
      payload: P
    };
  }), _;
  return p || m ? _ = x.map((P) => {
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
  }) : _ = g ? u.scale.map(y) : l.scale.map(y), {
    points: x,
    baseLine: _ ?? 0,
    isRange: m
  };
}
function sR(e) {
  var t = me(e, aR), r = Se();
  return /* @__PURE__ */ v.createElement(Vi, {
    id: t.id,
    type: "area"
  }, (n) => /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ef, { legendPayload: GL(t) }), /* @__PURE__ */ v.createElement(XL, {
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
  }), /* @__PURE__ */ v.createElement(tf, {
    type: "area",
    id: n,
    data: t.data,
    dataKey: t.dataKey,
    xAxisId: t.xAxisId,
    yAxisId: t.yAxisId,
    zAxisId: 0,
    stackId: Zm(t.stackId),
    hide: t.hide,
    barSize: void 0,
    baseValue: t.baseValue,
    isPanorama: r,
    connectNulls: t.connectNulls
  }), /* @__PURE__ */ v.createElement(oR, Lr({}, t, { id: n }))));
}
var cR = /* @__PURE__ */ v.memo(sR, Yr);
cR.displayName = "Area";
var fR = !0, eu = "Invariant failed";
function dR(e, t) {
  if (!e) {
    if (fR) throw new Error(eu);
    var r = typeof t == "function" ? t() : t, n = r ? "".concat(eu, ": ").concat(r) : eu;
    throw new Error(n);
  }
}
function Yu() {
  return Yu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Yu.apply(null, arguments);
}
function sf(e) {
  return /* @__PURE__ */ v.createElement(Xc, Yu({
    shapeType: "rectangle",
    activeClassName: "recharts-active-bar",
    inActiveClassName: "recharts-inactive-bar"
  }, e));
}
var vR = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
  return (n, i) => {
    if (Z(t)) return t;
    var a = Z(n) || ve(n);
    return a ? t(n, i) : (!a && dR(!1, "minPointSize callback function received a value with type of ".concat(typeof n, ". Currently only numbers or null/undefined are supported.")), r);
  };
}, hR = (e, t, r) => r, pR = (e, t) => t, Yi = I([Ri, pR], (e, t) => e.filter((r) => r.type === "bar").find((r) => r.id === t)), mR = I([Yi], (e) => e?.maxBarSize), yR = (e, t, r, n) => n, gR = I([
  ae,
  Ri,
  Kt,
  Wt,
  hR
], (e, t, r, n, i) => t.filter((a) => e === "horizontal" ? a.xAxisId === r : a.yAxisId === n).filter((a) => a.isPanorama === i).filter((a) => a.hide === !1).filter((a) => a.type === "bar")), bR = (e, t, r) => {
  var n = ae(e), i = Kt(e, t), a = Wt(e, t);
  if (!(i == null || a == null))
    return n === "horizontal" ? uo(e, "yAxis", a, r) : uo(e, "xAxis", i, r);
}, wR = (e, t) => {
  var r = ae(e), n = Kt(e, t), i = Wt(e, t);
  if (!(n == null || i == null))
    return r === "horizontal" ? Bv(e, "xAxis", n) : Bv(e, "yAxis", i);
}, xR = I([
  gR,
  sS,
  wR
], ZN), _R = (e, t, r) => {
  var n, i, a = Yi(e, t);
  if (a == null) return 0;
  var o = Kt(e, t), l = Wt(e, t);
  if (o == null || l == null) return 0;
  var u = ae(e), s = Dy(e), { maxBarSize: c } = a, f = ve(c) ? s : c, d, h;
  return u === "horizontal" ? (d = Bt(e, "xAxis", o, r), h = Rt(e, "xAxis", o, r)) : (d = Bt(e, "yAxis", l, r), h = Rt(e, "yAxis", l, r)), (n = (i = $t(d, h, !0)) !== null && i !== void 0 ? i : f) !== null && n !== void 0 ? n : 0;
}, Wb = (e, t, r) => {
  var n = ae(e), i = Kt(e, t), a = Wt(e, t);
  if (!(i == null || a == null)) {
    var o, l;
    return n === "horizontal" ? (o = Bt(e, "xAxis", i, r), l = Rt(e, "xAxis", i, r)) : (o = Bt(e, "yAxis", a, r), l = Rt(e, "yAxis", a, r)), $t(o, l);
  }
}, PR = I([
  xR,
  Dy,
  uS,
  Ny,
  _R,
  Wb,
  mR
], r$), OR = (e, t, r) => {
  var n = Kt(e, t);
  if (n != null)
    return Bt(e, "xAxis", n, r);
}, AR = (e, t, r) => {
  var n = Wt(e, t);
  if (n != null)
    return Bt(e, "yAxis", n, r);
}, SR = (e, t, r) => {
  var n = Kt(e, t);
  if (n != null)
    return Rt(e, "xAxis", n, r);
}, ER = (e, t, r) => {
  var n = Wt(e, t);
  if (n != null)
    return Rt(e, "yAxis", n, r);
}, kR = I([PR, Yi], i$), jR = I([bR, Yi], n$), CR = I([
  Ce,
  Is,
  OR,
  AR,
  SR,
  ER,
  kR,
  ae,
  Ey,
  Wb,
  jR,
  Yi,
  yR
], (e, t, r, n, i, a, o, l, u, s, c, f, d) => {
  var { chartData: h, dataStartIndex: p, dataEndIndex: y } = u;
  if (!(f == null || o == null || t == null || l !== "horizontal" && l !== "vertical" || r == null || n == null || i == null || a == null || s == null)) {
    var { data: g } = f, m;
    if (g != null && g.length > 0 ? m = g : m = h?.slice(p, y + 1), m != null)
      return i3({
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
        displayedData: m,
        offset: e,
        cells: d,
        dataStartIndex: p
      });
  }
}), IR = ["index"];
function Gu() {
  return Gu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Gu.apply(null, arguments);
}
function MR(e, t) {
  if (e == null) return {};
  var r, n, i = TR(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function TR(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var Ub = /* @__PURE__ */ (0, v.createContext)(void 0), DR = (e) => {
  var t = (0, v.useContext)(Ub);
  if (t != null) return t.stackId;
  if (e != null)
    return Zm(e);
}, NR = (e, t) => "recharts-bar-stack-clip-path-".concat(e, "-").concat(t), $R = (e) => {
  var t = (0, v.useContext)(Ub);
  if (t != null) {
    var { stackId: r } = t;
    return "url(#".concat(NR(r, e), ")");
  }
}, qb = (e) => {
  var { index: t } = e, r = MR(e, IR), n = $R(t);
  return /* @__PURE__ */ v.createElement(fe, Gu({
    className: "recharts-bar-stack-layer",
    clipPath: n
  }, r));
}, LR = [
  "onMouseEnter",
  "onMouseLeave",
  "onClick"
], RR = [
  "value",
  "background",
  "tooltipPosition"
], BR = ["id"], zR = [
  "onMouseEnter",
  "onClick",
  "onMouseLeave"
];
function wr() {
  return wr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, wr.apply(null, arguments);
}
function ip(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function He(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? ip(Object(r), !0).forEach(function(n) {
      FR(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : ip(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function FR(e, t, r) {
  return (t = KR(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function KR(e) {
  var t = WR(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function WR(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function xo(e, t) {
  if (e == null) return {};
  var r, n, i = UR(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function UR(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var qR = (e) => {
  var { dataKey: t, name: r, fill: n, legendType: i, hide: a } = e;
  return [{
    inactive: a,
    dataKey: t,
    type: i,
    color: n,
    value: zt(r, t),
    payload: e
  }];
}, HR = /* @__PURE__ */ v.memo((e) => {
  var { dataKey: t, stroke: r, strokeWidth: n, fill: i, name: a, hide: o, unit: l, tooltipType: u, id: s } = e, c = {
    dataDefinedOnItem: void 0,
    getPosition: Ot,
    settings: {
      stroke: r,
      strokeWidth: n,
      fill: i,
      dataKey: t,
      nameKey: void 0,
      name: zt(a, t),
      hide: o,
      type: u,
      color: i,
      unit: l,
      graphicalItemId: s
    }
  };
  return /* @__PURE__ */ v.createElement(Hi, { tooltipEntrySettings: c });
});
function VR(e) {
  var t = G(gr), { data: r, dataKey: n, background: i, allOtherBarProps: a } = e, { onMouseEnter: o, onMouseLeave: l, onClick: u } = a, s = xo(a, LR), c = Zc(o, n, a.id), f = Qc(l), d = Jc(u, n, a.id);
  if (!i || r == null) return null;
  var h = Zt(i);
  return /* @__PURE__ */ v.createElement(Te, { zIndex: a$(i, ge.barBackground) }, r.map((p, y) => {
    var { value: g, background: m, tooltipPosition: x } = p, _ = xo(p, RR);
    if (!m) return null;
    var P = c(p, y), A = f(p, y), O = d(p, y), j = He(He(He(He(He({
      option: i,
      isActive: String(y) === t
    }, _), {}, { fill: "#eee" }, m), h), Vr(s, p, y)), {}, {
      onMouseEnter: P,
      onMouseLeave: A,
      onClick: O,
      dataKey: n,
      index: y,
      className: "recharts-bar-background-rectangle"
    });
    return /* @__PURE__ */ v.createElement(sf, wr({ key: "background-bar-".concat(y) }, j));
  }));
}
function YR(e) {
  var { showLabels: t, children: r, rects: n } = e, i = n?.map((a) => {
    var o = {
      x: a.x,
      y: a.y,
      width: a.width,
      lowerWidth: a.width,
      upperWidth: a.width,
      height: a.height
    };
    return He(He({}, o), {}, {
      value: a.value,
      payload: a.payload,
      parentViewBox: a.parentViewBox,
      viewBox: o,
      fill: a.fill
    });
  });
  return /* @__PURE__ */ v.createElement(gl, { value: t ? i : void 0 }, r);
}
function GR(e) {
  var { shape: t, activeBar: r, baseProps: n, entry: i, index: a, dataKey: o } = e, l = G(gr), u = G(Nc), s = r && String(i.originalDataIndex) === l && (u == null || o === u), [c, f] = (0, v.useState)(!1), [d, h] = (0, v.useState)(!1);
  (0, v.useEffect)(() => {
    var _;
    return s ? (f(!0), _ = requestAnimationFrame(() => {
      h(!0);
    })) : h(!1), () => {
      cancelAnimationFrame(_);
    };
  }, [s]);
  var p = (0, v.useCallback)(() => {
    s || f(!1);
  }, [s]), y = s && d, g = s || c, m;
  s ? r === !0 ? m = t : m = r : m = t;
  var x = /* @__PURE__ */ v.createElement(sf, wr({}, n, { name: String(n.name) }, i, {
    isActive: y,
    option: m,
    index: a,
    dataKey: o,
    onTransitionEnd: p
  }));
  return g ? /* @__PURE__ */ v.createElement(Te, { zIndex: ge.activeBar }, /* @__PURE__ */ v.createElement(qb, { index: i.originalDataIndex }, x)) : x;
}
function XR(e) {
  var { shape: t, baseProps: r, entry: n, index: i, dataKey: a } = e;
  return /* @__PURE__ */ v.createElement(sf, wr({}, r, { name: String(r.name) }, n, {
    isActive: !1,
    option: t,
    index: i,
    dataKey: a
  }));
}
function ZR(e) {
  var t, { data: r, props: n } = e, i = (t = he(n)) !== null && t !== void 0 ? t : {}, { id: a } = i, o = xo(i, BR), { shape: l, dataKey: u, activeBar: s } = n, { onMouseEnter: c, onClick: f, onMouseLeave: d } = n, h = xo(n, zR), p = Zc(c, u, a), y = Qc(d), g = Jc(f, u, a);
  return r ? /* @__PURE__ */ v.createElement(v.Fragment, null, r.map((m, x) => /* @__PURE__ */ v.createElement(qb, wr({
    index: m.originalDataIndex,
    key: "rectangle-".concat(m?.x, "-").concat(m?.y, "-").concat(m?.value, "-").concat(x),
    className: "recharts-bar-rectangle"
  }, Vr(h, m, x), {
    onMouseEnter: p(m, x),
    onMouseLeave: y(m, x),
    onClick: g(m, x)
  }), s ? /* @__PURE__ */ v.createElement(GR, {
    shape: l,
    activeBar: s,
    baseProps: o,
    entry: m,
    index: x,
    dataKey: u
  }) : /* @__PURE__ */ v.createElement(XR, {
    shape: l,
    baseProps: o,
    entry: m,
    index: x,
    dataKey: u
  })))) : null;
}
function QR(e) {
  var { props: t, previousRectanglesRef: r } = e, { data: n, layout: i, isAnimationActive: a, animationBegin: o, animationDuration: l, animationEasing: u, onAnimationEnd: s, onAnimationStart: c } = t, f = r.current, d = Xr(t, "recharts-bar-"), [h, p] = (0, v.useState)(!1), y = !h, g = (0, v.useCallback)(() => {
    typeof s == "function" && s(), p(!1);
  }, [s]), m = (0, v.useCallback)(() => {
    typeof c == "function" && c(), p(!0);
  }, [c]);
  return /* @__PURE__ */ v.createElement(YR, {
    showLabels: y,
    rects: n
  }, /* @__PURE__ */ v.createElement(Gr, {
    animationId: d,
    begin: o,
    duration: l,
    isActive: a,
    easing: u,
    onAnimationEnd: g,
    onAnimationStart: m,
    key: d
  }, (x) => {
    var _ = x === 1 ? n : n?.map((P, A) => {
      var O = f && f[A];
      if (O) return He(He({}, P), {}, {
        x: le(O.x, P.x, x),
        y: le(O.y, P.y, x),
        width: le(O.width, P.width, x),
        height: le(O.height, P.height, x)
      });
      if (i === "horizontal") {
        var j = le(0, P.height, x), M = le(P.stackedBarStart, P.y, x);
        return He(He({}, P), {}, {
          y: M,
          height: j
        });
      }
      var T = le(0, P.width, x), F = le(P.stackedBarStart, P.x, x);
      return He(He({}, P), {}, {
        width: T,
        x: F
      });
    });
    return x > 0 && (r.current = _ ?? null), _ == null ? null : /* @__PURE__ */ v.createElement(fe, null, /* @__PURE__ */ v.createElement(ZR, {
      props: t,
      data: _
    }));
  }), /* @__PURE__ */ v.createElement(qi, { label: t.label }), t.children);
}
function JR(e) {
  var t = (0, v.useRef)(null);
  return /* @__PURE__ */ v.createElement(QR, {
    previousRectanglesRef: t,
    props: e
  });
}
var Hb = 0, e3 = (e, t) => {
  var r = Array.isArray(e.value) ? e.value[1] : e.value;
  return {
    x: e.x,
    y: e.y,
    value: r,
    errorVal: ue(e, t)
  };
}, t3 = class extends v.PureComponent {
  render() {
    var { hide: e, data: t, dataKey: r, className: n, xAxisId: i, yAxisId: a, needClip: o, background: l, id: u } = this.props;
    if (e || t == null) return null;
    var s = ne("recharts-bar", n), c = u;
    return /* @__PURE__ */ v.createElement(fe, {
      className: s,
      id: u
    }, o && /* @__PURE__ */ v.createElement("defs", null, /* @__PURE__ */ v.createElement(lf, {
      clipPathId: c,
      xAxisId: i,
      yAxisId: a
    })), /* @__PURE__ */ v.createElement(fe, {
      className: "recharts-bar-rectangles",
      clipPath: o ? "url(#clipPath-".concat(c, ")") : void 0
    }, /* @__PURE__ */ v.createElement(VR, {
      data: t,
      dataKey: r,
      background: l,
      allOtherBarProps: this.props
    }), /* @__PURE__ */ v.createElement(JR, this.props)));
  }
}, r3 = {
  activeBar: !1,
  animationBegin: 0,
  animationDuration: 400,
  animationEasing: "ease",
  background: !1,
  hide: !1,
  isAnimationActive: "auto",
  label: !1,
  legendType: "rect",
  minPointSize: Hb,
  xAxisId: 0,
  yAxisId: 0,
  zIndex: ge.bar
};
function n3(e) {
  var { xAxisId: t, yAxisId: r, hide: n, legendType: i, minPointSize: a, activeBar: o, animationBegin: l, animationDuration: u, animationEasing: s, isAnimationActive: c } = e, { needClip: f } = Al(t, r), d = xr(), h = Se(), p = Yc(e.children, yl), y = G((x) => CR(x, e.id, h, p));
  if (d !== "vertical" && d !== "horizontal") return null;
  var g, m = y?.[0];
  return m == null || m.height == null || m.width == null ? g = 0 : g = d === "vertical" ? m.height / 2 : m.width / 2, /* @__PURE__ */ v.createElement(kb, {
    xAxisId: t,
    yAxisId: r,
    data: y,
    dataPointFormatter: e3,
    errorBarOffset: g
  }, /* @__PURE__ */ v.createElement(t3, wr({}, e, {
    layout: d,
    needClip: f,
    data: y,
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
function i3(e) {
  var { layout: t, barSettings: { dataKey: r, minPointSize: n, hasCustomShape: i }, pos: a, bandSize: o, xAxis: l, yAxis: u, xAxisTicks: s, yAxisTicks: c, stackedData: f, displayedData: d, offset: h, cells: p, parentViewBox: y, dataStartIndex: g } = e, m = t === "horizontal" ? u : l, x = f ? m.scale.domain() : null, _ = rP({ numericAxis: m }), P = m.scale.map(_);
  return d.map((A, O) => {
    var j, M, T, F, D, L;
    if (f) {
      var $ = f[O + g];
      if ($ == null) return null;
      j = Z_($, x);
    } else
      j = ue(A, r), Array.isArray(j) || (j = [_, j]);
    var W = vR(n, Hb)(j[1], O);
    if (t === "horizontal") {
      var N, U = u.scale.map(j[0]), K = u.scale.map(j[1]);
      if (U == null || K == null) return null;
      M = qf({
        axis: l,
        ticks: s,
        bandSize: o,
        offset: a.offset,
        entry: A,
        index: O
      }), T = (N = K ?? U) !== null && N !== void 0 ? N : void 0, F = a.size;
      var b = U - K;
      if (D = _t(b) ? 0 : b, L = {
        x: M,
        y: h.top,
        width: F,
        height: h.height
      }, Math.abs(W) > 0 && Math.abs(D) < Math.abs(W)) {
        var w = Ne(D || W) * (Math.abs(W) - Math.abs(D));
        T -= w, D += w;
      }
    } else {
      var E = l.scale.map(j[0]), S = l.scale.map(j[1]);
      if (E == null || S == null) return null;
      if (M = E, T = qf({
        axis: u,
        ticks: c,
        bandSize: o,
        offset: a.offset,
        entry: A,
        index: O
      }), F = S - E, D = a.size, L = {
        x: h.left,
        y: T,
        width: h.width,
        height: D
      }, Math.abs(W) > 0 && Math.abs(F) < Math.abs(W)) {
        var C = Ne(F || W) * (Math.abs(W) - Math.abs(F));
        F += C;
      }
    }
    return M == null || T == null || F == null || D == null || !i && (F === 0 || D === 0) ? null : He(He({}, A), {}, {
      stackedBarStart: P,
      x: M,
      y: T,
      width: F,
      height: D,
      value: f ? j : j[1],
      payload: A,
      background: L,
      tooltipPosition: {
        x: M + F / 2,
        y: T + D / 2
      },
      parentViewBox: y,
      originalDataIndex: O
    }, p && p[O] && p[O].props);
  }).filter(Boolean);
}
function a3(e) {
  var t = me(e, r3), r = DR(t.stackId), n = Se();
  return /* @__PURE__ */ v.createElement(Vi, {
    id: t.id,
    type: "bar"
  }, (i) => /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ef, { legendPayload: qR(t) }), /* @__PURE__ */ v.createElement(HR, {
    dataKey: t.dataKey,
    stroke: t.stroke,
    strokeWidth: t.strokeWidth,
    fill: t.fill,
    name: t.name,
    hide: t.hide,
    unit: t.unit,
    tooltipType: t.tooltipType,
    id: i
  }), /* @__PURE__ */ v.createElement(tf, {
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
  }), /* @__PURE__ */ v.createElement(Te, { zIndex: t.zIndex }, /* @__PURE__ */ v.createElement(n3, wr({}, t, { id: i })))));
}
var o3 = /* @__PURE__ */ v.memo(a3, Yr);
o3.displayName = "Bar";
var l3 = ["domain", "range"], u3 = ["domain", "range"];
function ap(e, t) {
  if (e == null) return {};
  var r, n, i = s3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function s3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function op(e, t) {
  return e === t ? !0 : Array.isArray(e) && e.length === 2 && Array.isArray(t) && t.length === 2 ? e[0] === t[0] && e[1] === t[1] : !1;
}
function Vb(e, t) {
  if (e === t) return !0;
  var { domain: r, range: n } = e, i = ap(e, l3), { domain: a, range: o } = t, l = ap(t, u3);
  return !op(r, a) || !op(n, o) ? !1 : Yr(i, l);
}
var c3 = ["type"], f3 = [
  "dangerouslySetInnerHTML",
  "ticks",
  "scale"
], d3 = ["id", "scale"];
function Xu() {
  return Xu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Xu.apply(null, arguments);
}
function lp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function up(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? lp(Object(r), !0).forEach(function(n) {
      v3(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : lp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function v3(e, t, r) {
  return (t = h3(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function h3(e) {
  var t = p3(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function p3(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Zu(e, t) {
  if (e == null) return {};
  var r, n, i = m3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function m3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function y3(e) {
  var t = de(), r = (0, v.useRef)(null), n = $s(), { type: i } = e, a = Zu(e, c3), o = Mn(n, "xAxis", i), l = (0, v.useMemo)(() => {
    if (o != null)
      return up(up({}, a), {}, { type: o });
  }, [a, o]);
  return (0, v.useLayoutEffect)(() => {
    l != null && (r.current === null ? t(iN(l)) : r.current !== l && t(aN({
      prev: r.current,
      next: l
    })), r.current = l);
  }, [l, t]), (0, v.useLayoutEffect)(() => () => {
    r.current && (t(oN(r.current)), r.current = null);
  }, [t]), null;
}
var g3 = (e) => {
  var { xAxisId: t, className: r } = e, n = G(Is), i = Se(), a = "xAxis", o = G((m) => s0(m, a, t, i)), l = G((m) => a0(m, t)), u = G((m) => Zj(m, t)), s = G((m) => Rg(m, t));
  if (l == null || u == null || s == null) return null;
  var { dangerouslySetInnerHTML: c, ticks: f, scale: d } = e, h = Zu(e, f3), { id: p, scale: y } = s, g = Zu(s, d3);
  return /* @__PURE__ */ v.createElement(of, Xu({}, h, g, {
    x: u.x,
    y: u.y,
    width: l.width,
    height: l.height,
    className: ne("recharts-".concat(a, " ").concat(a), r),
    viewBox: n,
    ticks: o,
    axisType: a,
    axisId: t
  }));
}, b3 = {
  allowDataOverflow: Ee.allowDataOverflow,
  allowDecimals: Ee.allowDecimals,
  allowDuplicatedCategory: Ee.allowDuplicatedCategory,
  angle: Ee.angle,
  axisLine: Xt.axisLine,
  height: Ee.height,
  hide: !1,
  includeHidden: Ee.includeHidden,
  interval: Ee.interval,
  label: !1,
  minTickGap: Ee.minTickGap,
  mirror: Ee.mirror,
  orientation: Ee.orientation,
  padding: Ee.padding,
  reversed: Ee.reversed,
  scale: Ee.scale,
  tick: Ee.tick,
  tickCount: Ee.tickCount,
  tickLine: Xt.tickLine,
  tickSize: Xt.tickSize,
  type: Ee.type,
  niceTicks: Ee.niceTicks,
  xAxisId: 0
}, w3 = (e) => {
  var t = me(e, b3);
  return /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(y3, {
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
  }), /* @__PURE__ */ v.createElement(g3, t));
}, x3 = /* @__PURE__ */ v.memo(w3, Vb);
x3.displayName = "XAxis";
var _3 = ["type"], P3 = [
  "dangerouslySetInnerHTML",
  "ticks",
  "scale"
], O3 = ["id", "scale"];
function Qu() {
  return Qu = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, Qu.apply(null, arguments);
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
function cp(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? sp(Object(r), !0).forEach(function(n) {
      A3(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : sp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function A3(e, t, r) {
  return (t = S3(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function S3(e) {
  var t = E3(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function E3(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Ju(e, t) {
  if (e == null) return {};
  var r, n, i = k3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function k3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function j3(e) {
  var t = de(), r = (0, v.useRef)(null), n = $s(), { type: i } = e, a = Ju(e, _3), o = Mn(n, "yAxis", i), l = (0, v.useMemo)(() => {
    if (o != null)
      return cp(cp({}, a), {}, { type: o });
  }, [o, a]);
  return (0, v.useLayoutEffect)(() => {
    l != null && (r.current === null ? t(lN(l)) : r.current !== l && t(uN({
      prev: r.current,
      next: l
    })), r.current = l);
  }, [l, t]), (0, v.useLayoutEffect)(() => () => {
    r.current && (t(sN(r.current)), r.current = null);
  }, [t]), null;
}
function C3(e) {
  var { yAxisId: t, className: r, width: n, label: i } = e, a = (0, v.useRef)(null), o = (0, v.useRef)(null), l = G(Is), u = Se(), s = de(), c = "yAxis", f = G((O) => o0(O, t)), d = G((O) => Jj(O, t)), h = G((O) => s0(O, c, t, u)), p = G((O) => Bg(O, t));
  if ((0, v.useLayoutEffect)(() => {
    if (!(n !== "auto" || !f || zc(i) || /* @__PURE__ */ (0, v.isValidElement)(i) || p == null)) {
      var O = a.current;
      if (O) {
        var j = O.getCalculatedWidth();
        Math.round(f.width) !== Math.round(j) && s(cN({
          id: t,
          width: j
        }));
      }
    }
  }, [
    h,
    f,
    s,
    i,
    t,
    n,
    p
  ]), f == null || d == null || p == null) return null;
  var { dangerouslySetInnerHTML: y, ticks: g, scale: m } = e, x = Ju(e, P3), { id: _, scale: P } = p, A = Ju(p, O3);
  return /* @__PURE__ */ v.createElement(of, Qu({}, x, A, {
    ref: a,
    labelRef: o,
    x: d.x,
    y: d.y,
    tickTextProps: n === "auto" ? { width: void 0 } : { width: n },
    width: f.width,
    height: f.height,
    className: ne("recharts-".concat(c, " ").concat(c), r),
    viewBox: l,
    ticks: h,
    axisType: c,
    axisId: t
  }));
}
var I3 = {
  allowDataOverflow: ke.allowDataOverflow,
  allowDecimals: ke.allowDecimals,
  allowDuplicatedCategory: ke.allowDuplicatedCategory,
  angle: ke.angle,
  axisLine: Xt.axisLine,
  hide: !1,
  includeHidden: ke.includeHidden,
  interval: ke.interval,
  label: !1,
  minTickGap: ke.minTickGap,
  mirror: ke.mirror,
  orientation: ke.orientation,
  padding: ke.padding,
  reversed: ke.reversed,
  scale: ke.scale,
  tick: ke.tick,
  tickCount: ke.tickCount,
  tickLine: Xt.tickLine,
  tickSize: Xt.tickSize,
  type: ke.type,
  niceTicks: ke.niceTicks,
  width: ke.width,
  yAxisId: 0
}, M3 = (e) => {
  var t = me(e, I3);
  return /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(j3, {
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
  }), /* @__PURE__ */ v.createElement(C3, t));
}, T3 = /* @__PURE__ */ v.memo(M3, Vb);
T3.displayName = "YAxis";
var D3 = (e, t) => t, cf = I([
  D3,
  ae,
  Dn,
  $e,
  k0,
  lr,
  uC,
  Ce
], pC);
function N3(e) {
  return "getBBox" in e.currentTarget && typeof e.currentTarget.getBBox == "function";
}
function ff(e) {
  var t = e.currentTarget.getBoundingClientRect(), r, n;
  if (N3(e)) {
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
var Yb = et("mouseClick"), Gb = Ei();
Gb.startListening({
  actionCreator: Yb,
  effect: (e, t) => {
    var r = e.payload, n = cf(t.getState(), ff(r));
    n?.activeIndex != null && t.dispatch(d2({
      activeIndex: n.activeIndex,
      activeDataKey: void 0,
      activeCoordinate: n.activeCoordinate
    }));
  }
});
var es = et("mouseMove"), Xb = Ei(), un = null, Ar = null, tu = null;
Xb.startListening({
  actionCreator: es,
  effect: (e, t) => {
    var r = e.payload, { throttleDelay: n, throttledEvents: i } = t.getState().eventSettings, a = i === "all" || i?.includes("mousemove");
    un !== null && (cancelAnimationFrame(un), un = null), Ar !== null && (typeof n != "number" || !a) && (clearTimeout(Ar), Ar = null), tu = ff(r);
    var o = () => {
      var l = t.getState(), u = Ki(l, l.tooltip.settings.shared);
      if (!tu) {
        un = null, Ar = null;
        return;
      }
      if (u === "axis") {
        var s = cf(l, tu);
        s?.activeIndex != null ? t.dispatch(g0({
          activeIndex: s.activeIndex,
          activeDataKey: void 0,
          activeCoordinate: s.activeCoordinate
        })) : t.dispatch(y0());
      }
      un = null, Ar = null;
    };
    if (!a) {
      o();
      return;
    }
    n === "raf" ? un = requestAnimationFrame(o) : typeof n == "number" && Ar === null && (Ar = setTimeout(o, n));
  }
});
function $3(e, t) {
  return t instanceof HTMLElement ? "HTMLElement <".concat(t.tagName, ' class="').concat(t.className, '">') : t === window ? "global.window" : e === "children" && typeof t == "object" && t !== null ? "<<CHILDREN>>" : t;
}
var fp = {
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
}, Zb = qe({
  name: "rootProps",
  initialState: fp,
  reducers: { updateOptions: (e, t) => {
    var r;
    e.accessibilityLayer = t.payload.accessibilityLayer, e.barCategoryGap = t.payload.barCategoryGap, e.barGap = (r = t.payload.barGap) !== null && r !== void 0 ? r : fp.barGap, e.barSize = t.payload.barSize, e.maxBarSize = t.payload.maxBarSize, e.stackOffset = t.payload.stackOffset, e.syncId = t.payload.syncId, e.syncMethod = t.payload.syncMethod, e.className = t.payload.className, e.baseValue = t.payload.baseValue, e.reverseStackOrder = t.payload.reverseStackOrder;
  } }
}), L3 = Zb.reducer, { updateOptions: R3 } = Zb.actions, Qb = qe({
  name: "polarOptions",
  initialState: null,
  reducers: { updatePolarOptions: (e, t) => e === null ? t.payload : (e.startAngle = t.payload.startAngle, e.endAngle = t.payload.endAngle, e.cx = t.payload.cx, e.cy = t.payload.cy, e.innerRadius = t.payload.innerRadius, e.outerRadius = t.payload.outerRadius, e) }
}), { updatePolarOptions: B3 } = Qb.actions, z3 = Qb.reducer, Jb = et("keyDown"), e1 = et("focus"), t1 = et("blur"), Sl = Ei(), sn = null, Sr = null, ha = null;
Sl.startListening({
  actionCreator: Jb,
  effect: (e, t) => {
    ha = e.payload, sn !== null && (cancelAnimationFrame(sn), sn = null);
    var { throttleDelay: r, throttledEvents: n } = t.getState().eventSettings, i = n === "all" || n.includes("keydown");
    Sr !== null && (typeof r != "number" || !i) && (clearTimeout(Sr), Sr = null);
    var a = () => {
      try {
        var o = t.getState();
        if (o.rootProps.accessibilityLayer === !1) return;
        var { keyboardInteraction: l } = o.tooltip, u = ha;
        if (u !== "ArrowRight" && u !== "ArrowLeft" && u !== "Enter") return;
        var s = ai(l, Ur(o), kn(o), jn(o)), c = s == null ? -1 : Number(s), f = !Number.isFinite(c) || c < 0, d = lr(o), h = Ur(o), p = Ki(o, o.tooltip.settings.shared);
        if (u === "Enter") {
          if (f) return;
          var y = fo(o, p, "hover", String(l.index));
          t.dispatch(co({
            active: !l.active,
            activeIndex: l.index,
            activeCoordinate: y
          }));
          return;
        }
        var g = t2(o) === "left-to-right" ? 1 : -1, m = u === "ArrowRight" ? 1 : -1, x;
        if (f) {
          var _ = kn(o), P = jn(o), A = m * g, O = (D) => ({
            active: !1,
            index: String(D),
            dataKey: void 0,
            graphicalItemId: void 0,
            coordinate: void 0
          });
          if (x = -1, A > 0) {
            for (var j = 0; j < h.length; j++) if (ai(O(j), h, _, P) != null) {
              x = j;
              break;
            }
          } else for (var M = h.length - 1; M >= 0; M--) if (ai(O(M), h, _, P) != null) {
            x = M;
            break;
          }
          if (x < 0) return;
        } else {
          x = c + m * g;
          var T = d?.length || h.length;
          if (T === 0 || x >= T || x < 0) return;
        }
        var F = fo(o, p, "hover", String(x));
        t.dispatch(co({
          active: !0,
          activeIndex: x.toString(),
          activeCoordinate: F
        }));
      } finally {
        sn = null, Sr = null;
      }
    };
    if (!i) {
      a();
      return;
    }
    r === "raf" ? sn = requestAnimationFrame(a) : typeof r == "number" && Sr === null && (a(), ha = null, Sr = setTimeout(() => {
      ha ? a() : (Sr = null, sn = null);
    }, r));
  }
});
Sl.startListening({
  actionCreator: e1,
  effect: (e, t) => {
    var r = t.getState();
    if (r.rootProps.accessibilityLayer !== !1) {
      var { keyboardInteraction: n } = r.tooltip;
      if (!n.active && n.index == null) {
        var i = "0", a = fo(r, Ki(r, r.tooltip.settings.shared), "hover", String(i));
        t.dispatch(co({
          active: !0,
          activeIndex: i,
          activeCoordinate: a
        }));
      }
    }
  }
});
Sl.startListening({
  actionCreator: t1,
  effect: (e, t) => {
    var r = t.getState();
    if (r.rootProps.accessibilityLayer !== !1) {
      var { keyboardInteraction: n } = r.tooltip;
      n.active && t.dispatch(co({
        active: !1,
        activeIndex: n.index,
        activeCoordinate: n.coordinate
      }));
    }
  }
});
function r1(e) {
  e.persist();
  var { currentTarget: t } = e;
  return new Proxy(e, { get: (r, n) => {
    if (n === "currentTarget") return t;
    var i = Reflect.get(r, n);
    return typeof i == "function" ? i.bind(r) : i;
  } });
}
var ot = et("externalEvent"), n1 = Ei(), pa = /* @__PURE__ */ new Map(), Qn = /* @__PURE__ */ new Map(), ru = /* @__PURE__ */ new Map();
n1.startListening({
  actionCreator: ot,
  effect: (e, t) => {
    var { handler: r, reactEvent: n } = e.payload;
    if (r != null) {
      var i = n.type, a = r1(n);
      ru.set(i, {
        handler: r,
        reactEvent: a
      });
      var o = pa.get(i);
      o !== void 0 && (cancelAnimationFrame(o), pa.delete(i));
      var { throttleDelay: l, throttledEvents: u } = t.getState().eventSettings, s = u, c = s === "all" || s?.includes(i), f = Qn.get(i);
      f !== void 0 && (typeof l != "number" || !c) && (clearTimeout(f), Qn.delete(i));
      var d = () => {
        var y = ru.get(i);
        try {
          if (!y) return;
          var { handler: g, reactEvent: m } = y, x = t.getState(), _ = {
            activeCoordinate: V2(x),
            activeDataKey: Nc(x),
            activeIndex: gr(x),
            activeLabel: I0(x),
            activeTooltipIndex: gr(x),
            isTooltipActive: Y2(x)
          };
          g && g(_, m);
        } finally {
          pa.delete(i), Qn.delete(i), ru.delete(i);
        }
      };
      if (!c) {
        d();
        return;
      }
      if (l === "raf") {
        var h = requestAnimationFrame(d);
        pa.set(i, h);
      } else if (typeof l == "number") {
        if (!Qn.has(i)) {
          d();
          var p = setTimeout(d, l);
          Qn.set(i, p);
        }
      } else d();
    }
  }
});
var F3 = I([Bn], (e) => e.tooltipItemPayloads), K3 = I([
  F3,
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
}), i1 = et("touchMove"), a1 = Ei(), Er = null, ur = null, dp = null, Jn = null;
a1.startListening({
  actionCreator: i1,
  effect: (e, t) => {
    var r = e.payload;
    if (!(r.touches == null || r.touches.length === 0)) {
      Jn = r1(r);
      var { throttleDelay: n, throttledEvents: i } = t.getState().eventSettings, a = i === "all" || i.includes("touchmove");
      Er !== null && (cancelAnimationFrame(Er), Er = null), ur !== null && (typeof n != "number" || !a) && (clearTimeout(ur), ur = null), dp = Array.from(r.touches).map((l) => ff({
        clientX: l.clientX,
        clientY: l.clientY,
        currentTarget: r.currentTarget
      }));
      var o = () => {
        if (Jn != null) {
          var l = t.getState(), u = Ki(l, l.tooltip.settings.shared);
          if (u === "axis") {
            var s, c = (s = dp) === null || s === void 0 ? void 0 : s[0];
            if (c == null) {
              Er = null, ur = null;
              return;
            }
            var f = cf(l, c);
            f?.activeIndex != null && t.dispatch(g0({
              activeIndex: f.activeIndex,
              activeDataKey: void 0,
              activeCoordinate: f.activeCoordinate
            }));
          } else if (u === "item") {
            var d, h = Jn.touches[0];
            if (document.elementFromPoint == null || h == null) return;
            var p = document.elementFromPoint(h.clientX, h.clientY);
            if (!p || !p.getAttribute) return;
            var y = p.getAttribute(Jm), g = (d = p.getAttribute("data-recharts-item-id")) !== null && d !== void 0 ? d : void 0, m = tn(l).find((P) => P.id === g);
            if (y == null || m == null || g == null) return;
            var { dataKey: x } = m, _ = K3(l, y, g);
            t.dispatch(m0({
              activeDataKey: x,
              activeIndex: y,
              activeCoordinate: _,
              activeGraphicalItemId: g
            }));
          }
          Er = null, ur = null;
        }
      };
      if (!a) {
        o();
        return;
      }
      n === "raf" ? Er = requestAnimationFrame(o) : typeof n == "number" && ur === null && (o(), Jn = null, ur = setTimeout(() => {
        Jn ? o() : (ur = null, Er = null);
      }, n));
    }
  }
});
var df = {
  throttleDelay: "raf",
  throttledEvents: [
    "mousemove",
    "touchmove",
    "pointermove",
    "scroll",
    "wheel"
  ]
}, o1 = qe({
  name: "eventSettings",
  initialState: df,
  reducers: { setEventSettings: (e, t) => {
    t.payload.throttleDelay != null && (e.throttleDelay = t.payload.throttleDelay), t.payload.throttledEvents != null && (e.throttledEvents = t.payload.throttledEvents);
  } }
}), { setEventSettings: W3 } = o1.actions, U3 = o1.reducer, q3 = wm({
  brush: o$,
  cartesianAxis: fN,
  chartData: WC,
  errorBars: aL,
  eventSettings: U3,
  graphicalItems: vD,
  layout: H_,
  legend: QP,
  options: RC,
  polarAxis: GM,
  polarOptions: z3,
  referenceElements: c$,
  renderedTicks: E$,
  rootProps: L3,
  tooltip: v2,
  zIndex: EC
}), H3 = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "Chart";
  return g_({
    reducer: q3,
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
        Gb.middleware,
        Xb.middleware,
        Sl.middleware,
        n1.middleware,
        a1.middleware
      ]);
    },
    enhancers: (n) => {
      var i = n;
      return typeof n == "function" && (i = n()), i.concat(Nm({ type: "raf" }));
    },
    devTools: Cn.devToolsEnabled && {
      serialize: { replacer: $3 },
      name: "recharts-".concat(r)
    }
  });
};
function l1(e) {
  var { preloadedState: t, children: r, reduxStoreName: n } = e, i = Se(), a = (0, v.useRef)(null);
  if (i) return r;
  a.current == null && (a.current = H3(t, n));
  var o = Os;
  return /* @__PURE__ */ v.createElement(hO, {
    context: o,
    store: a.current
  }, r);
}
function V3(e) {
  var { layout: t, margin: r } = e, n = de(), i = Se();
  return (0, v.useEffect)(() => {
    i || (n(W_(t)), n(K_(r)));
  }, [
    n,
    i,
    t,
    r
  ]), null;
}
var u1 = /* @__PURE__ */ (0, v.memo)(V3, Yr);
function s1(e) {
  var t = de();
  return (0, v.useEffect)(() => {
    t(R3(e));
  }, [t, e]), null;
}
var Y3 = (e) => {
  var t = de();
  return (0, v.useEffect)(() => {
    t(W3(e));
  }, [t, e]), null;
}, c1 = /* @__PURE__ */ (0, v.memo)(Y3, Yr);
function vp(e) {
  var { zIndex: t, isPanorama: r } = e, n = (0, v.useRef)(null), i = de();
  return (0, v.useLayoutEffect)(() => (n.current && i(AC({
    zIndex: t,
    element: n.current,
    isPanorama: r
  })), () => {
    i(SC({
      zIndex: t,
      isPanorama: r
    }));
  }), [
    i,
    t,
    r
  ]), /* @__PURE__ */ v.createElement("g", {
    tabIndex: -1,
    ref: n,
    className: "recharts-zIndex-layer_".concat(t)
  });
}
function hp(e) {
  var { children: t, isPanorama: r } = e, n = G(yC);
  if (!n || n.length === 0) return t;
  var i = n.filter((o) => o < 0), a = n.filter((o) => o > 0);
  return /* @__PURE__ */ v.createElement(v.Fragment, null, i.map((o) => /* @__PURE__ */ v.createElement(vp, {
    key: o,
    zIndex: o,
    isPanorama: r
  })), t, a.map((o) => /* @__PURE__ */ v.createElement(vp, {
    key: o,
    zIndex: o,
    isPanorama: r
  })));
}
var G3 = ["children"];
function X3(e, t) {
  if (e == null) return {};
  var r, n, i = Z3(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function Z3(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
function _o() {
  return _o = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, _o.apply(null, arguments);
}
var Q3 = {
  width: "100%",
  height: "100%",
  display: "block"
}, J3 = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var r = Ds(), n = Ns(), i = my();
  if (!Nt(r) || !Nt(n)) return null;
  var { children: a, otherAttributes: o, title: l, desc: u } = e, s, c;
  return o != null && (typeof o.tabIndex == "number" ? s = o.tabIndex : s = i ? 0 : void 0, typeof o.role == "string" ? c = o.role : c = i ? "application" : void 0), /* @__PURE__ */ v.createElement(cs, _o({}, o, {
    title: l,
    desc: u,
    role: c,
    tabIndex: s,
    width: r,
    height: n,
    style: Q3,
    ref: t
  }), a);
}), eB = (e) => {
  var { children: t } = e, r = G(Ho);
  if (!r) return null;
  var { width: n, height: i, y: a, x: o } = r;
  return /* @__PURE__ */ v.createElement(cs, {
    width: n,
    height: i,
    x: o,
    y: a
  }, t);
}, pp = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { children: r } = e, n = X3(e, G3);
  return Se() ? /* @__PURE__ */ v.createElement(eB, null, /* @__PURE__ */ v.createElement(hp, { isPanorama: !0 }, r)) : /* @__PURE__ */ v.createElement(J3, _o({ ref: t }, n), /* @__PURE__ */ v.createElement(hp, { isPanorama: !1 }, r));
});
function tB() {
  var e = de(), [t, r] = (0, v.useState)(null), n = G(uP);
  return (0, v.useEffect)(() => {
    if (t != null) {
      var i = t.getBoundingClientRect().width / t.offsetWidth;
      ie(i) && i !== n && e(q_(i));
    }
  }, [
    t,
    e,
    n
  ]), r;
}
function mp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function rB(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? mp(Object(r), !0).forEach(function(n) {
      nB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : mp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function nB(e, t, r) {
  return (t = iB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function iB(e) {
  var t = aB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function aB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function pr() {
  return pr = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, pr.apply(null, arguments);
}
var oB = () => (QC(), null);
function Po(e) {
  if (typeof e == "number") return e;
  if (typeof e == "string") {
    var t = parseFloat(e);
    if (!Number.isNaN(t)) return t;
  }
  return 0;
}
var lB = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var r, n, i = (0, v.useRef)(null), [a, o] = (0, v.useState)({
    containerWidth: Po((r = e.style) === null || r === void 0 ? void 0 : r.width),
    containerHeight: Po((n = e.style) === null || n === void 0 ? void 0 : n.height)
  }), l = (0, v.useCallback)((s, c) => {
    o((f) => {
      var d = Math.round(s), h = Math.round(c);
      return f.containerWidth === d && f.containerHeight === h ? f : {
        containerWidth: d,
        containerHeight: h
      };
    });
  }, []), u = (0, v.useCallback)((s) => {
    if (typeof t == "function" && t(s), i.current != null && (i.current.disconnect(), i.current = null), s != null && typeof ResizeObserver < "u") {
      var { width: c, height: f } = s.getBoundingClientRect();
      l(c, f);
      var d = (p) => {
        var y = p[0];
        if (y != null) {
          var { width: g, height: m } = y.contentRect;
          l(g, m);
        }
      }, h = new ResizeObserver(d);
      h.observe(s), i.current = h;
    }
  }, [t, l]);
  return (0, v.useEffect)(() => () => {
    var s = i.current;
    s?.disconnect();
  }, [l]), /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ki, {
    width: a.containerWidth,
    height: a.containerHeight
  }), /* @__PURE__ */ v.createElement("div", pr({ ref: u }, e)));
}), uB = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { width: r, height: n } = e, [i, a] = (0, v.useState)({
    containerWidth: Po(r),
    containerHeight: Po(n)
  }), o = (0, v.useCallback)((u, s) => {
    a((c) => {
      var f = Math.round(u), d = Math.round(s);
      return c.containerWidth === f && c.containerHeight === d ? c : {
        containerWidth: f,
        containerHeight: d
      };
    });
  }, []), l = (0, v.useCallback)((u) => {
    if (typeof t == "function" && t(u), u != null) {
      var { width: s, height: c } = u.getBoundingClientRect();
      o(s, c);
    }
  }, [t, o]);
  return /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ki, {
    width: i.containerWidth,
    height: i.containerHeight
  }), /* @__PURE__ */ v.createElement("div", pr({ ref: l }, e)));
}), sB = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { width: r, height: n } = e;
  return /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ki, {
    width: r,
    height: n
  }), /* @__PURE__ */ v.createElement("div", pr({ ref: t }, e)));
}), cB = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { width: r, height: n } = e;
  return typeof r == "string" || typeof n == "string" ? /* @__PURE__ */ v.createElement(uB, pr({}, e, { ref: t })) : typeof r == "number" && typeof n == "number" ? /* @__PURE__ */ v.createElement(sB, pr({}, e, {
    width: r,
    height: n,
    ref: t
  })) : /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ki, {
    width: r,
    height: n
  }), /* @__PURE__ */ v.createElement("div", pr({ ref: t }, e)));
});
function fB(e) {
  return e ? lB : cB;
}
var dB = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { children: r, className: n, height: i, onClick: a, onContextMenu: o, onDoubleClick: l, onMouseDown: u, onMouseEnter: s, onMouseLeave: c, onMouseMove: f, onMouseUp: d, onTouchEnd: h, onTouchMove: p, onTouchStart: y, style: g, width: m, responsive: x, dispatchTouchEvents: _ = !0 } = e, P = (0, v.useRef)(null), A = de(), [O, j] = (0, v.useState)(null), [M, T] = (0, v.useState)(null), F = tB(), D = Ms(), L = D?.width > 0 ? D.width : m, $ = D?.height > 0 ? D.height : i, W = (0, v.useCallback)((V) => {
    F(V), typeof t == "function" && t(V), j(V), T(V), V != null && (P.current = V);
  }, [
    F,
    t,
    j,
    T
  ]), N = (0, v.useCallback)((V) => {
    A(Yb(V)), A(ot({
      handler: a,
      reactEvent: V
    }));
  }, [A, a]), U = (0, v.useCallback)((V) => {
    A(es(V)), A(ot({
      handler: s,
      reactEvent: V
    }));
  }, [A, s]), K = (0, v.useCallback)((V) => {
    A(y0()), A(ot({
      handler: c,
      reactEvent: V
    }));
  }, [A, c]), b = (0, v.useCallback)((V) => {
    A(es(V)), A(ot({
      handler: f,
      reactEvent: V
    }));
  }, [A, f]), w = (0, v.useCallback)(() => {
    A(e1());
  }, [A]), E = (0, v.useCallback)(() => {
    A(t1());
  }, [A]), S = (0, v.useCallback)((V) => {
    A(Jb(V.key));
  }, [A]), C = (0, v.useCallback)((V) => {
    A(ot({
      handler: o,
      reactEvent: V
    }));
  }, [A, o]), k = (0, v.useCallback)((V) => {
    A(ot({
      handler: l,
      reactEvent: V
    }));
  }, [A, l]), R = (0, v.useCallback)((V) => {
    A(ot({
      handler: u,
      reactEvent: V
    }));
  }, [A, u]), z = (0, v.useCallback)((V) => {
    A(ot({
      handler: d,
      reactEvent: V
    }));
  }, [A, d]), q = (0, v.useCallback)((V) => {
    A(ot({
      handler: y,
      reactEvent: V
    }));
  }, [A, y]), X = (0, v.useCallback)((V) => {
    _ && A(i1(V)), A(ot({
      handler: p,
      reactEvent: V
    }));
  }, [
    A,
    _,
    p
  ]), Y = (0, v.useCallback)((V) => {
    A(ot({
      handler: h,
      reactEvent: V
    }));
  }, [A, h]), B = fB(x);
  return /* @__PURE__ */ v.createElement(z0.Provider, { value: O }, /* @__PURE__ */ v.createElement(Dp.Provider, { value: M }, /* @__PURE__ */ v.createElement(B, {
    width: L ?? g?.width,
    height: $ ?? g?.height,
    className: ne("recharts-wrapper", n),
    style: rB({
      position: "relative",
      cursor: "default",
      width: L,
      height: $
    }, g),
    onClick: N,
    onContextMenu: C,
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
  }, /* @__PURE__ */ v.createElement(oB, null), r)));
}), vB = [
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
function hB(e, t) {
  if (e == null) return {};
  var r, n, i = pB(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function pB(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
}
var f1 = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var { width: r, height: n, responsive: i, children: a, className: o, style: l, compact: u, title: s, desc: c } = e, f = he(hB(e, vB));
  return u ? /* @__PURE__ */ v.createElement(v.Fragment, null, /* @__PURE__ */ v.createElement(ki, {
    width: r,
    height: n
  }), /* @__PURE__ */ v.createElement(pp, {
    otherAttributes: f,
    title: s,
    desc: c
  }, a)) : /* @__PURE__ */ v.createElement(dB, {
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
  }, /* @__PURE__ */ v.createElement(pp, {
    otherAttributes: f,
    title: s,
    desc: c,
    ref: t
  }, /* @__PURE__ */ v.createElement(d$, null, a)));
});
function ts() {
  return ts = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, ts.apply(null, arguments);
}
function yp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function mB(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? yp(Object(r), !0).forEach(function(n) {
      yB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : yp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function yB(e, t, r) {
  return (t = gB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function gB(e) {
  var t = bB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function bB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var wB = {
  top: 5,
  right: 5,
  bottom: 5,
  left: 5
}, xB = mB({
  accessibilityLayer: !0,
  barCategoryGap: "10%",
  barGap: 4,
  layout: "horizontal",
  margin: wB,
  responsive: !1,
  reverseStackOrder: !1,
  stackOffset: "none",
  syncMethod: "index"
}, df), vf = /* @__PURE__ */ (0, v.forwardRef)(function(t, r) {
  var n, i = me(t.categoricalChartProps, xB), { chartName: a, defaultTooltipEventType: o, validateTooltipEventTypes: l, tooltipPayloadSearcher: u, categoricalChartProps: s } = t, c = {
    chartName: a,
    defaultTooltipEventType: o,
    validateTooltipEventTypes: l,
    tooltipPayloadSearcher: u,
    eventEmitter: void 0
  };
  return /* @__PURE__ */ v.createElement(l1, {
    preloadedState: { options: c },
    reduxStoreName: (n = s.id) !== null && n !== void 0 ? n : a
  }, /* @__PURE__ */ v.createElement(xb, { chartData: s.data }), /* @__PURE__ */ v.createElement(u1, {
    layout: i.layout,
    margin: i.margin
  }), /* @__PURE__ */ v.createElement(c1, {
    throttleDelay: i.throttleDelay,
    throttledEvents: i.throttledEvents
  }), /* @__PURE__ */ v.createElement(s1, {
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
  }), /* @__PURE__ */ v.createElement(f1, ts({}, i, { ref: r })));
}), _B = ["axis"], RF = /* @__PURE__ */ (0, v.forwardRef)((e, t) => /* @__PURE__ */ v.createElement(vf, {
  chartName: "LineChart",
  defaultTooltipEventType: "axis",
  validateTooltipEventTypes: _B,
  tooltipPayloadSearcher: Ui,
  categoricalChartProps: e,
  ref: t
})), PB = ["axis", "item"], BF = /* @__PURE__ */ (0, v.forwardRef)((e, t) => /* @__PURE__ */ v.createElement(vf, {
  chartName: "BarChart",
  defaultTooltipEventType: "axis",
  validateTooltipEventTypes: PB,
  tooltipPayloadSearcher: Ui,
  categoricalChartProps: e,
  ref: t
}));
function OB(e) {
  var t = de();
  return (0, v.useEffect)(() => {
    t(B3(e));
  }, [t, e]), null;
}
var AB = ["layout"];
function rs() {
  return rs = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var n in r) ({}).hasOwnProperty.call(r, n) && (e[n] = r[n]);
    }
    return e;
  }, rs.apply(null, arguments);
}
function SB(e, t) {
  if (e == null) return {};
  var r, n, i = EB(e, t);
  if (Object.getOwnPropertySymbols) {
    var a = Object.getOwnPropertySymbols(e);
    for (n = 0; n < a.length; n++) r = a[n], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (i[r] = e[r]);
  }
  return i;
}
function EB(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e) if ({}.hasOwnProperty.call(e, n)) {
    if (t.indexOf(n) !== -1) continue;
    r[n] = e[n];
  }
  return r;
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
function kB(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? gp(Object(r), !0).forEach(function(n) {
      jB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : gp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function jB(e, t, r) {
  return (t = CB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function CB(e) {
  var t = IB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function IB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var MB = {
  top: 5,
  right: 5,
  bottom: 5,
  left: 5
}, hf = kB({
  accessibilityLayer: !0,
  stackOffset: "none",
  barCategoryGap: "10%",
  barGap: 4,
  margin: MB,
  reverseStackOrder: !1,
  syncMethod: "index",
  layout: "radial",
  responsive: !1,
  cx: "50%",
  cy: "50%",
  innerRadius: 0,
  outerRadius: "80%"
}, df), d1 = /* @__PURE__ */ (0, v.forwardRef)(function(t, r) {
  var n, i = me(t.categoricalChartProps, hf), { layout: a } = i, o = SB(i, AB), { chartName: l, defaultTooltipEventType: u, validateTooltipEventTypes: s, tooltipPayloadSearcher: c } = t, f = {
    chartName: l,
    defaultTooltipEventType: u,
    validateTooltipEventTypes: s,
    tooltipPayloadSearcher: c,
    eventEmitter: void 0
  };
  return /* @__PURE__ */ v.createElement(l1, {
    preloadedState: { options: f },
    reduxStoreName: (n = i.id) !== null && n !== void 0 ? n : l
  }, /* @__PURE__ */ v.createElement(xb, { chartData: i.data }), /* @__PURE__ */ v.createElement(u1, {
    layout: a,
    margin: i.margin
  }), /* @__PURE__ */ v.createElement(c1, {
    throttleDelay: i.throttleDelay,
    throttledEvents: i.throttledEvents
  }), /* @__PURE__ */ v.createElement(s1, {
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
  }), /* @__PURE__ */ v.createElement(OB, {
    cx: i.cx,
    cy: i.cy,
    startAngle: i.startAngle,
    endAngle: i.endAngle,
    innerRadius: i.innerRadius,
    outerRadius: i.outerRadius
  }), /* @__PURE__ */ v.createElement(f1, rs({}, o, { ref: r })));
});
function bp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function wp(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? bp(Object(r), !0).forEach(function(n) {
      TB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : bp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function TB(e, t, r) {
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
var $B = ["item"], LB = wp(wp({}, hf), {}, {
  layout: "centric",
  startAngle: 0,
  endAngle: 360
}), zF = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var r = me(e, LB);
  return /* @__PURE__ */ v.createElement(d1, {
    chartName: "PieChart",
    defaultTooltipEventType: "item",
    validateTooltipEventTypes: $B,
    tooltipPayloadSearcher: Ui,
    categoricalChartProps: r,
    ref: t
  });
});
function xp(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    t && (n = n.filter(function(i) {
      return Object.getOwnPropertyDescriptor(e, i).enumerable;
    })), r.push.apply(r, n);
  }
  return r;
}
function _p(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? xp(Object(r), !0).forEach(function(n) {
      RB(e, n, r[n]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : xp(Object(r)).forEach(function(n) {
      Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
    });
  }
  return e;
}
function RB(e, t, r) {
  return (t = BB(t)) in e ? Object.defineProperty(e, t, {
    value: r,
    enumerable: !0,
    configurable: !0,
    writable: !0
  }) : e[t] = r, e;
}
function BB(e) {
  var t = zB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function zB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t || "default");
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var FB = ["axis"], KB = _p(_p({}, hf), {}, {
  layout: "centric",
  startAngle: 90,
  endAngle: -270
}), FF = /* @__PURE__ */ (0, v.forwardRef)((e, t) => {
  var r = me(e, KB);
  return /* @__PURE__ */ v.createElement(d1, {
    chartName: "RadarChart",
    defaultTooltipEventType: "axis",
    validateTooltipEventTypes: FB,
    tooltipPayloadSearcher: Ui,
    categoricalChartProps: r,
    ref: t
  });
}), WB = ["axis"], KF = /* @__PURE__ */ (0, v.forwardRef)((e, t) => /* @__PURE__ */ v.createElement(vf, {
  chartName: "AreaChart",
  defaultTooltipEventType: "axis",
  validateTooltipEventTypes: WB,
  tooltipPayloadSearcher: Ui,
  categoricalChartProps: e,
  ref: t
}));
function UB(e) {
  return e;
}
var Pa = 1, nu = 2, ns = 3, ma = 4, Pp = 1e-6;
function qB(e) {
  return "translate(" + e + ",0)";
}
function HB(e) {
  return "translate(0," + e + ")";
}
function VB(e) {
  return (t) => +e(t);
}
function YB(e, t) {
  return t = Math.max(0, e.bandwidth() - t * 2) / 2, e.round() && (t = Math.round(t)), (r) => +e(r) + t;
}
function GB() {
  return !this.__axis;
}
function v1(e, t) {
  var r = [], n = null, i = null, a = 6, o = 6, l = 3, u = typeof window < "u" && window.devicePixelRatio > 1 ? 0 : 0.5, s = e === Pa || e === ma ? -1 : 1, c = e === ma || e === nu ? "x" : "y", f = e === Pa || e === ns ? qB : HB;
  function d(h) {
    var p = n ?? (t.ticks ? t.ticks.apply(t, r) : t.domain()), y = i ?? (t.tickFormat ? t.tickFormat.apply(t, r) : UB), g = Math.max(a, 0) + l, m = t.range(), x = +m[0] + u, _ = +m[m.length - 1] + u, P = (t.bandwidth ? YB : VB)(t.copy(), u), A = h.selection ? h.selection() : h, O = A.selectAll(".domain").data([null]), j = A.selectAll(".tick").data(p, t).order(), M = j.exit(), T = j.enter().append("g").attr("class", "tick"), F = j.select("line"), D = j.select("text");
    O = O.merge(O.enter().insert("path", ".tick").attr("class", "domain").attr("stroke", "currentColor")), j = j.merge(T), F = F.merge(T.append("line").attr("stroke", "currentColor").attr(c + "2", s * a)), D = D.merge(T.append("text").attr("fill", "currentColor").attr(c, s * g).attr("dy", e === Pa ? "0em" : e === ns ? "0.71em" : "0.32em")), h !== A && (O = O.transition(h), j = j.transition(h), F = F.transition(h), D = D.transition(h), M = M.transition(h).attr("opacity", Pp).attr("transform", function(L) {
      return isFinite(L = P(L)) ? f(L + u) : this.getAttribute("transform");
    }), T.attr("opacity", Pp).attr("transform", function(L) {
      var $ = this.parentNode.__axis;
      return f(($ && isFinite($ = $(L)) ? $ : P(L)) + u);
    })), M.remove(), O.attr("d", e === ma || e === nu ? o ? "M" + s * o + "," + x + "H" + u + "V" + _ + "H" + s * o : "M" + u + "," + x + "V" + _ : o ? "M" + x + "," + s * o + "V" + u + "H" + _ + "V" + s * o : "M" + x + "," + u + "H" + _), j.attr("opacity", 1).attr("transform", function(L) {
      return f(P(L) + u);
    }), F.attr(c + "2", s * a), D.attr(c, s * g).text(y), A.filter(GB).attr("fill", "none").attr("font-size", 10).attr("font-family", "sans-serif").attr("text-anchor", e === nu ? "start" : e === ma ? "end" : "middle"), A.each(function() {
      this.__axis = P;
    });
  }
  return d.scale = function(h) {
    return arguments.length ? (t = h, d) : t;
  }, d.ticks = function() {
    return r = Array.from(arguments), d;
  }, d.tickArguments = function(h) {
    return arguments.length ? (r = h == null ? [] : Array.from(h), d) : r.slice();
  }, d.tickValues = function(h) {
    return arguments.length ? (n = h == null ? null : Array.from(h), d) : n && n.slice();
  }, d.tickFormat = function(h) {
    return arguments.length ? (i = h, d) : i;
  }, d.tickSize = function(h) {
    return arguments.length ? (a = o = +h, d) : a;
  }, d.tickSizeInner = function(h) {
    return arguments.length ? (a = +h, d) : a;
  }, d.tickSizeOuter = function(h) {
    return arguments.length ? (o = +h, d) : o;
  }, d.tickPadding = function(h) {
    return arguments.length ? (l = +h, d) : l;
  }, d.offset = function(h) {
    return arguments.length ? (u = +h, d) : u;
  }, d;
}
function WF(e) {
  return v1(Pa, e);
}
function UF(e) {
  return v1(ns, e);
}
var XB = "http://www.w3.org/1999/xhtml", Op = {
  svg: "http://www.w3.org/2000/svg",
  xhtml: XB,
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};
function h1(e) {
  var t = e += "", r = t.indexOf(":");
  return r >= 0 && (t = e.slice(0, r)) !== "xmlns" && (e = e.slice(r + 1)), Op.hasOwnProperty(t) ? {
    space: Op[t],
    local: e
  } : e;
}
function ZB(e) {
  return function() {
    var t = this.ownerDocument, r = this.namespaceURI;
    return r === "http://www.w3.org/1999/xhtml" && t.documentElement.namespaceURI === "http://www.w3.org/1999/xhtml" ? t.createElement(e) : t.createElementNS(r, e);
  };
}
function QB(e) {
  return function() {
    return this.ownerDocument.createElementNS(e.space, e.local);
  };
}
function p1(e) {
  var t = h1(e);
  return (t.local ? QB : ZB)(t);
}
function JB() {
}
function m1(e) {
  return e == null ? JB : function() {
    return this.querySelector(e);
  };
}
function ez(e) {
  typeof e != "function" && (e = m1(e));
  for (var t = this._groups, r = t.length, n = new Array(r), i = 0; i < r; ++i) for (var a = t[i], o = a.length, l = n[i] = new Array(o), u, s, c = 0; c < o; ++c) (u = a[c]) && (s = e.call(u, u.__data__, c, a)) && ("__data__" in u && (s.__data__ = u.__data__), l[c] = s);
  return new rt(n, this._parents);
}
function tz(e) {
  return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function rz() {
  return [];
}
function nz(e) {
  return e == null ? rz : function() {
    return this.querySelectorAll(e);
  };
}
function iz(e) {
  return function() {
    return tz(e.apply(this, arguments));
  };
}
function az(e) {
  typeof e == "function" ? e = iz(e) : e = nz(e);
  for (var t = this._groups, r = t.length, n = [], i = [], a = 0; a < r; ++a) for (var o = t[a], l = o.length, u, s = 0; s < l; ++s) (u = o[s]) && (n.push(e.call(u, u.__data__, s, o)), i.push(u));
  return new rt(n, i);
}
function oz(e) {
  return function() {
    return this.matches(e);
  };
}
function y1(e) {
  return function(t) {
    return t.matches(e);
  };
}
var lz = Array.prototype.find;
function uz(e) {
  return function() {
    return lz.call(this.children, e);
  };
}
function sz() {
  return this.firstElementChild;
}
function cz(e) {
  return this.select(e == null ? sz : uz(typeof e == "function" ? e : y1(e)));
}
var fz = Array.prototype.filter;
function dz() {
  return Array.from(this.children);
}
function vz(e) {
  return function() {
    return fz.call(this.children, e);
  };
}
function hz(e) {
  return this.selectAll(e == null ? dz : vz(typeof e == "function" ? e : y1(e)));
}
function pz(e) {
  typeof e != "function" && (e = oz(e));
  for (var t = this._groups, r = t.length, n = new Array(r), i = 0; i < r; ++i) for (var a = t[i], o = a.length, l = n[i] = [], u, s = 0; s < o; ++s) (u = a[s]) && e.call(u, u.__data__, s, a) && l.push(u);
  return new rt(n, this._parents);
}
function g1(e) {
  return new Array(e.length);
}
function mz() {
  return new rt(this._enter || this._groups.map(g1), this._parents);
}
function Oo(e, t) {
  this.ownerDocument = e.ownerDocument, this.namespaceURI = e.namespaceURI, this._next = null, this._parent = e, this.__data__ = t;
}
Oo.prototype = {
  constructor: Oo,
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
function yz(e) {
  return function() {
    return e;
  };
}
function gz(e, t, r, n, i, a) {
  for (var o = 0, l, u = t.length, s = a.length; o < s; ++o) (l = t[o]) ? (l.__data__ = a[o], n[o] = l) : r[o] = new Oo(e, a[o]);
  for (; o < u; ++o) (l = t[o]) && (i[o] = l);
}
function bz(e, t, r, n, i, a, o) {
  var l, u, s = /* @__PURE__ */ new Map(), c = t.length, f = a.length, d = new Array(c), h;
  for (l = 0; l < c; ++l) (u = t[l]) && (d[l] = h = o.call(u, u.__data__, l, t) + "", s.has(h) ? i[l] = u : s.set(h, u));
  for (l = 0; l < f; ++l)
    h = o.call(e, a[l], l, a) + "", (u = s.get(h)) ? (n[l] = u, u.__data__ = a[l], s.delete(h)) : r[l] = new Oo(e, a[l]);
  for (l = 0; l < c; ++l) (u = t[l]) && s.get(d[l]) === u && (i[l] = u);
}
function wz(e) {
  return e.__data__;
}
function xz(e, t) {
  if (!arguments.length) return Array.from(this, wz);
  var r = t ? bz : gz, n = this._parents, i = this._groups;
  typeof e != "function" && (e = yz(e));
  for (var a = i.length, o = new Array(a), l = new Array(a), u = new Array(a), s = 0; s < a; ++s) {
    var c = n[s], f = i[s], d = f.length, h = _z(e.call(c, c && c.__data__, s, n)), p = h.length, y = l[s] = new Array(p), g = o[s] = new Array(p);
    r(c, f, y, g, u[s] = new Array(d), h, t);
    for (var m = 0, x = 0, _, P; m < p; ++m) if (_ = y[m]) {
      for (m >= x && (x = m + 1); !(P = g[x]) && ++x < p; ) ;
      _._next = P || null;
    }
  }
  return o = new rt(o, n), o._enter = l, o._exit = u, o;
}
function _z(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function Pz() {
  return new rt(this._exit || this._groups.map(g1), this._parents);
}
function Oz(e, t, r) {
  var n = this.enter(), i = this, a = this.exit();
  return typeof e == "function" ? (n = e(n), n && (n = n.selection())) : n = n.append(e + ""), t != null && (i = t(i), i && (i = i.selection())), r == null ? a.remove() : r(a), n && i ? n.merge(i).order() : i;
}
function Az(e) {
  for (var t = e.selection ? e.selection() : e, r = this._groups, n = t._groups, i = r.length, a = n.length, o = Math.min(i, a), l = new Array(i), u = 0; u < o; ++u) for (var s = r[u], c = n[u], f = s.length, d = l[u] = new Array(f), h, p = 0; p < f; ++p) (h = s[p] || c[p]) && (d[p] = h);
  for (; u < i; ++u) l[u] = r[u];
  return new rt(l, this._parents);
}
function Sz() {
  for (var e = this._groups, t = -1, r = e.length; ++t < r; ) for (var n = e[t], i = n.length - 1, a = n[i], o; --i >= 0; ) (o = n[i]) && (a && o.compareDocumentPosition(a) ^ 4 && a.parentNode.insertBefore(o, a), a = o);
  return this;
}
function Ez(e) {
  e || (e = kz);
  function t(f, d) {
    return f && d ? e(f.__data__, d.__data__) : !f - !d;
  }
  for (var r = this._groups, n = r.length, i = new Array(n), a = 0; a < n; ++a) {
    for (var o = r[a], l = o.length, u = i[a] = new Array(l), s, c = 0; c < l; ++c) (s = o[c]) && (u[c] = s);
    u.sort(t);
  }
  return new rt(i, this._parents).order();
}
function kz(e, t) {
  return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function jz() {
  var e = arguments[0];
  return arguments[0] = this, e.apply(null, arguments), this;
}
function Cz() {
  return Array.from(this);
}
function Iz() {
  for (var e = this._groups, t = 0, r = e.length; t < r; ++t) for (var n = e[t], i = 0, a = n.length; i < a; ++i) {
    var o = n[i];
    if (o) return o;
  }
  return null;
}
function Mz() {
  let e = 0;
  for (const t of this) ++e;
  return e;
}
function Tz() {
  return !this.node();
}
function Dz(e) {
  for (var t = this._groups, r = 0, n = t.length; r < n; ++r) for (var i = t[r], a = 0, o = i.length, l; a < o; ++a) (l = i[a]) && e.call(l, l.__data__, a, i);
  return this;
}
function Nz(e) {
  return function() {
    this.removeAttribute(e);
  };
}
function $z(e) {
  return function() {
    this.removeAttributeNS(e.space, e.local);
  };
}
function Lz(e, t) {
  return function() {
    this.setAttribute(e, t);
  };
}
function Rz(e, t) {
  return function() {
    this.setAttributeNS(e.space, e.local, t);
  };
}
function Bz(e, t) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? this.removeAttribute(e) : this.setAttribute(e, r);
  };
}
function zz(e, t) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, r);
  };
}
function Fz(e, t) {
  var r = h1(e);
  if (arguments.length < 2) {
    var n = this.node();
    return r.local ? n.getAttributeNS(r.space, r.local) : n.getAttribute(r);
  }
  return this.each((t == null ? r.local ? $z : Nz : typeof t == "function" ? r.local ? zz : Bz : r.local ? Rz : Lz)(r, t));
}
function b1(e) {
  return e.ownerDocument && e.ownerDocument.defaultView || e.document && e || e.defaultView;
}
function Kz(e) {
  return function() {
    this.style.removeProperty(e);
  };
}
function Wz(e, t, r) {
  return function() {
    this.style.setProperty(e, t, r);
  };
}
function Uz(e, t, r) {
  return function() {
    var n = t.apply(this, arguments);
    n == null ? this.style.removeProperty(e) : this.style.setProperty(e, n, r);
  };
}
function qz(e, t, r) {
  return arguments.length > 1 ? this.each((t == null ? Kz : typeof t == "function" ? Uz : Wz)(e, t, r ?? "")) : Hz(this.node(), e);
}
function Hz(e, t) {
  return e.style.getPropertyValue(t) || b1(e).getComputedStyle(e, null).getPropertyValue(t);
}
function Vz(e) {
  return function() {
    delete this[e];
  };
}
function Yz(e, t) {
  return function() {
    this[e] = t;
  };
}
function Gz(e, t) {
  return function() {
    var r = t.apply(this, arguments);
    r == null ? delete this[e] : this[e] = r;
  };
}
function Xz(e, t) {
  return arguments.length > 1 ? this.each((t == null ? Vz : typeof t == "function" ? Gz : Yz)(e, t)) : this.node()[e];
}
function w1(e) {
  return e.trim().split(/^|\s+/);
}
function pf(e) {
  return e.classList || new x1(e);
}
function x1(e) {
  this._node = e, this._names = w1(e.getAttribute("class") || "");
}
x1.prototype = {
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
function _1(e, t) {
  for (var r = pf(e), n = -1, i = t.length; ++n < i; ) r.add(t[n]);
}
function P1(e, t) {
  for (var r = pf(e), n = -1, i = t.length; ++n < i; ) r.remove(t[n]);
}
function Zz(e) {
  return function() {
    _1(this, e);
  };
}
function Qz(e) {
  return function() {
    P1(this, e);
  };
}
function Jz(e, t) {
  return function() {
    (t.apply(this, arguments) ? _1 : P1)(this, e);
  };
}
function e5(e, t) {
  var r = w1(e + "");
  if (arguments.length < 2) {
    for (var n = pf(this.node()), i = -1, a = r.length; ++i < a; ) if (!n.contains(r[i])) return !1;
    return !0;
  }
  return this.each((typeof t == "function" ? Jz : t ? Zz : Qz)(r, t));
}
function t5() {
  this.textContent = "";
}
function r5(e) {
  return function() {
    this.textContent = e;
  };
}
function n5(e) {
  return function() {
    var t = e.apply(this, arguments);
    this.textContent = t ?? "";
  };
}
function i5(e) {
  return arguments.length ? this.each(e == null ? t5 : (typeof e == "function" ? n5 : r5)(e)) : this.node().textContent;
}
function a5() {
  this.innerHTML = "";
}
function o5(e) {
  return function() {
    this.innerHTML = e;
  };
}
function l5(e) {
  return function() {
    var t = e.apply(this, arguments);
    this.innerHTML = t ?? "";
  };
}
function u5(e) {
  return arguments.length ? this.each(e == null ? a5 : (typeof e == "function" ? l5 : o5)(e)) : this.node().innerHTML;
}
function s5() {
  this.nextSibling && this.parentNode.appendChild(this);
}
function c5() {
  return this.each(s5);
}
function f5() {
  this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function d5() {
  return this.each(f5);
}
function v5(e) {
  var t = typeof e == "function" ? e : p1(e);
  return this.select(function() {
    return this.appendChild(t.apply(this, arguments));
  });
}
function h5() {
  return null;
}
function p5(e, t) {
  var r = typeof e == "function" ? e : p1(e), n = t == null ? h5 : typeof t == "function" ? t : m1(t);
  return this.select(function() {
    return this.insertBefore(r.apply(this, arguments), n.apply(this, arguments) || null);
  });
}
function m5() {
  var e = this.parentNode;
  e && e.removeChild(this);
}
function y5() {
  return this.each(m5);
}
function g5() {
  var e = this.cloneNode(!1), t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function b5() {
  var e = this.cloneNode(!0), t = this.parentNode;
  return t ? t.insertBefore(e, this.nextSibling) : e;
}
function w5(e) {
  return this.select(e ? b5 : g5);
}
function x5(e) {
  return arguments.length ? this.property("__data__", e) : this.node().__data__;
}
function _5(e) {
  return function(t) {
    e.call(this, t, this.__data__);
  };
}
function P5(e) {
  return e.trim().split(/^|\s+/).map(function(t) {
    var r = "", n = t.indexOf(".");
    return n >= 0 && (r = t.slice(n + 1), t = t.slice(0, n)), {
      type: t,
      name: r
    };
  });
}
function O5(e) {
  return function() {
    var t = this.__on;
    if (t) {
      for (var r = 0, n = -1, i = t.length, a; r < i; ++r) a = t[r], (!e.type || a.type === e.type) && a.name === e.name ? this.removeEventListener(a.type, a.listener, a.options) : t[++n] = a;
      ++n ? t.length = n : delete this.__on;
    }
  };
}
function A5(e, t, r) {
  return function() {
    var n = this.__on, i, a = _5(t);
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
function S5(e, t, r) {
  var n = P5(e + ""), i, a = n.length, o;
  if (arguments.length < 2) {
    var l = this.node().__on;
    if (l) {
      for (var u = 0, s = l.length, c; u < s; ++u) for (i = 0, c = l[u]; i < a; ++i) if ((o = n[i]).type === c.type && o.name === c.name) return c.value;
    }
    return;
  }
  for (l = t ? A5 : O5, i = 0; i < a; ++i) this.each(l(n[i], t, r));
  return this;
}
function O1(e, t, r) {
  var n = b1(e), i = n.CustomEvent;
  typeof i == "function" ? i = new i(t, r) : (i = n.document.createEvent("Event"), r ? (i.initEvent(t, r.bubbles, r.cancelable), i.detail = r.detail) : i.initEvent(t, !1, !1)), e.dispatchEvent(i);
}
function E5(e, t) {
  return function() {
    return O1(this, e, t);
  };
}
function k5(e, t) {
  return function() {
    return O1(this, e, t.apply(this, arguments));
  };
}
function j5(e, t) {
  return this.each((typeof t == "function" ? k5 : E5)(e, t));
}
function* C5() {
  for (var e = this._groups, t = 0, r = e.length; t < r; ++t) for (var n = e[t], i = 0, a = n.length, o; i < a; ++i) (o = n[i]) && (yield o);
}
var A1 = [null];
function rt(e, t) {
  this._groups = e, this._parents = t;
}
function I5() {
  return new rt([[document.documentElement]], A1);
}
function M5() {
  return this;
}
rt.prototype = I5.prototype = {
  constructor: rt,
  select: ez,
  selectAll: az,
  selectChild: cz,
  selectChildren: hz,
  filter: pz,
  data: xz,
  enter: mz,
  exit: Pz,
  join: Oz,
  merge: Az,
  selection: M5,
  order: Sz,
  sort: Ez,
  call: jz,
  nodes: Cz,
  node: Iz,
  size: Mz,
  empty: Tz,
  each: Dz,
  attr: Fz,
  style: qz,
  property: Xz,
  classed: e5,
  text: i5,
  html: u5,
  raise: c5,
  lower: d5,
  append: v5,
  insert: p5,
  remove: y5,
  clone: w5,
  datum: x5,
  on: S5,
  dispatch: j5,
  [Symbol.iterator]: C5
};
function qF(e) {
  return typeof e == "string" ? new rt([[document.querySelector(e)]], [document.documentElement]) : new rt([[e]], A1);
}
function T5(e) {
  var t = 0, r = e.children, n = r && r.length;
  if (!n) t = 1;
  else for (; --n >= 0; ) t += r[n].value;
  e.value = t;
}
function D5() {
  return this.eachAfter(T5);
}
function N5(e, t) {
  let r = -1;
  for (const n of this) e.call(t, n, ++r, this);
  return this;
}
function $5(e, t) {
  for (var r = this, n = [r], i, a, o = -1; r = n.pop(); )
    if (e.call(t, r, ++o, this), i = r.children) for (a = i.length - 1; a >= 0; --a) n.push(i[a]);
  return this;
}
function L5(e, t) {
  for (var r = this, n = [r], i = [], a, o, l, u = -1; r = n.pop(); )
    if (i.push(r), a = r.children) for (o = 0, l = a.length; o < l; ++o) n.push(a[o]);
  for (; r = i.pop(); ) e.call(t, r, ++u, this);
  return this;
}
function R5(e, t) {
  let r = -1;
  for (const n of this) if (e.call(t, n, ++r, this)) return n;
}
function B5(e) {
  return this.eachAfter(function(t) {
    for (var r = +e(t.data) || 0, n = t.children, i = n && n.length; --i >= 0; ) r += n[i].value;
    t.value = r;
  });
}
function z5(e) {
  return this.eachBefore(function(t) {
    t.children && t.children.sort(e);
  });
}
function F5(e) {
  for (var t = this, r = K5(t, e), n = [t]; t !== r; )
    t = t.parent, n.push(t);
  for (var i = n.length; e !== r; )
    n.splice(i, 0, e), e = e.parent;
  return n;
}
function K5(e, t) {
  if (e === t) return e;
  var r = e.ancestors(), n = t.ancestors(), i = null;
  for (e = r.pop(), t = n.pop(); e === t; )
    i = e, e = r.pop(), t = n.pop();
  return i;
}
function W5() {
  for (var e = this, t = [e]; e = e.parent; ) t.push(e);
  return t;
}
function U5() {
  return Array.from(this);
}
function q5() {
  var e = [];
  return this.eachBefore(function(t) {
    t.children || e.push(t);
  }), e;
}
function H5() {
  var e = this, t = [];
  return e.each(function(r) {
    r !== e && t.push({
      source: r.parent,
      target: r
    });
  }), t;
}
function* V5() {
  var e = this, t, r = [e], n, i, a;
  do
    for (t = r.reverse(), r = []; e = t.pop(); )
      if (yield e, n = e.children) for (i = 0, a = n.length; i < a; ++i) r.push(n[i]);
  while (r.length);
}
function S1(e, t) {
  e instanceof Map ? (e = [void 0, e], t === void 0 && (t = X5)) : t === void 0 && (t = G5);
  for (var r = new Ao(e), n, i = [r], a, o, l, u; n = i.pop(); ) if ((o = t(n.data)) && (u = (o = Array.from(o)).length))
    for (n.children = o, l = u - 1; l >= 0; --l)
      i.push(a = o[l] = new Ao(o[l])), a.parent = n, a.depth = n.depth + 1;
  return r.eachBefore(Q5);
}
function Y5() {
  return S1(this).eachBefore(Z5);
}
function G5(e) {
  return e.children;
}
function X5(e) {
  return Array.isArray(e) ? e[1] : null;
}
function Z5(e) {
  e.data.value !== void 0 && (e.value = e.data.value), e.data = e.data.data;
}
function Q5(e) {
  var t = 0;
  do
    e.height = t;
  while ((e = e.parent) && e.height < ++t);
}
function Ao(e) {
  this.data = e, this.depth = this.height = 0, this.parent = null;
}
Ao.prototype = S1.prototype = {
  constructor: Ao,
  count: D5,
  each: N5,
  eachAfter: L5,
  eachBefore: $5,
  find: R5,
  sum: B5,
  sort: z5,
  path: F5,
  ancestors: W5,
  descendants: U5,
  leaves: q5,
  links: H5,
  copy: Y5,
  [Symbol.iterator]: V5
};
function J5(e) {
  if (typeof e != "function") throw new Error();
  return e;
}
function ei() {
  return 0;
}
function ti(e) {
  return function() {
    return e;
  };
}
function e4(e) {
  e.x0 = Math.round(e.x0), e.y0 = Math.round(e.y0), e.x1 = Math.round(e.x1), e.y1 = Math.round(e.y1);
}
function t4(e, t, r, n, i) {
  for (var a = e.children, o, l = -1, u = a.length, s = e.value && (n - t) / e.value; ++l < u; )
    o = a[l], o.y0 = r, o.y1 = i, o.x0 = t, o.x1 = t += o.value * s;
}
function r4(e, t, r, n, i) {
  for (var a = e.children, o, l = -1, u = a.length, s = e.value && (i - r) / e.value; ++l < u; )
    o = a[l], o.x0 = t, o.x1 = n, o.y0 = r, o.y1 = r += o.value * s;
}
var n4 = (1 + Math.sqrt(5)) / 2;
function i4(e, t, r, n, i, a) {
  for (var o = [], l = t.children, u, s, c = 0, f = 0, d = l.length, h, p, y = t.value, g, m, x, _, P, A, O; c < d; ) {
    h = i - r, p = a - n;
    do
      g = l[f++].value;
    while (!g && f < d);
    for (m = x = g, A = Math.max(p / h, h / p) / (y * e), O = g * g * A, P = Math.max(x / O, O / m); f < d; ++f) {
      if (g += s = l[f].value, s < m && (m = s), s > x && (x = s), O = g * g * A, _ = Math.max(x / O, O / m), _ > P) {
        g -= s;
        break;
      }
      P = _;
    }
    o.push(u = {
      value: g,
      dice: h < p,
      children: l.slice(c, f)
    }), u.dice ? t4(u, r, n, i, y ? n += p * g / y : a) : r4(u, r, n, y ? r += h * g / y : i, a), y -= g, c = f;
  }
  return o;
}
var a4 = (function e(t) {
  function r(n, i, a, o, l) {
    i4(t, n, i, a, o, l);
  }
  return r.ratio = function(n) {
    return e((n = +n) > 1 ? n : 1);
  }, r;
})(n4);
function HF() {
  var e = a4, t = !1, r = 1, n = 1, i = [0], a = ei, o = ei, l = ei, u = ei, s = ei;
  function c(d) {
    return d.x0 = d.y0 = 0, d.x1 = r, d.y1 = n, d.eachBefore(f), i = [0], t && d.eachBefore(e4), d;
  }
  function f(d) {
    var h = i[d.depth], p = d.x0 + h, y = d.y0 + h, g = d.x1 - h, m = d.y1 - h;
    g < p && (p = g = (p + g) / 2), m < y && (y = m = (y + m) / 2), d.x0 = p, d.y0 = y, d.x1 = g, d.y1 = m, d.children && (h = i[d.depth + 1] = a(d) / 2, p += s(d) - h, y += o(d) - h, g -= l(d) - h, m -= u(d) - h, g < p && (p = g = (p + g) / 2), m < y && (y = m = (y + m) / 2), e(d, p, y, g, m));
  }
  return c.round = function(d) {
    return arguments.length ? (t = !!d, c) : t;
  }, c.size = function(d) {
    return arguments.length ? (r = +d[0], n = +d[1], c) : [r, n];
  }, c.tile = function(d) {
    return arguments.length ? (e = J5(d), c) : e;
  }, c.padding = function(d) {
    return arguments.length ? c.paddingInner(d).paddingOuter(d) : c.paddingInner();
  }, c.paddingInner = function(d) {
    return arguments.length ? (a = typeof d == "function" ? d : ti(+d), c) : a;
  }, c.paddingOuter = function(d) {
    return arguments.length ? c.paddingTop(d).paddingRight(d).paddingBottom(d).paddingLeft(d) : c.paddingTop();
  }, c.paddingTop = function(d) {
    return arguments.length ? (o = typeof d == "function" ? d : ti(+d), c) : o;
  }, c.paddingRight = function(d) {
    return arguments.length ? (l = typeof d == "function" ? d : ti(+d), c) : l;
  }, c.paddingBottom = function(d) {
    return arguments.length ? (u = typeof d == "function" ? d : ti(+d), c) : u;
  }, c.paddingLeft = function(d) {
    return arguments.length ? (s = typeof d == "function" ? d : ti(+d), c) : s;
  }, c;
}
function o4(e) {
  for (var t = e.length / 6 | 0, r = new Array(t), n = 0; n < t; ) r[n] = "#" + e.slice(n * 6, ++n * 6);
  return r;
}
var VF = o4("4e79a7f28e2ce1575976b7b259a14fedc949af7aa1ff9da79c755fbab0ab");
function Ap(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r < n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r < i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function E1(e, t) {
  let r;
  if (t === void 0)
    for (const n of e) n != null && (r > n || r === void 0 && n >= n) && (r = n);
  else {
    let n = -1;
    for (let i of e) (i = t(i, ++n, e)) != null && (r > i || r === void 0 && i >= i) && (r = i);
  }
  return r;
}
function iu(e, t) {
  let r = 0;
  if (t === void 0)
    for (let n of e) (n = +n) && (r += n);
  else {
    let n = -1;
    for (let i of e) (i = +t(i, ++n, e)) && (r += i);
  }
  return r;
}
function l4(e) {
  return e.target.depth;
}
function YF(e) {
  return e.depth;
}
function GF(e, t) {
  return t - 1 - e.height;
}
function u4(e, t) {
  return e.sourceLinks.length ? e.depth : t - 1;
}
function XF(e) {
  return e.targetLinks.length ? e.depth : e.sourceLinks.length ? E1(e.sourceLinks, l4) - 1 : 0;
}
function ya(e) {
  return function() {
    return e;
  };
}
function Sp(e, t) {
  return So(e.source, t.source) || e.index - t.index;
}
function Ep(e, t) {
  return So(e.target, t.target) || e.index - t.index;
}
function So(e, t) {
  return e.y0 - t.y0;
}
function au(e) {
  return e.value;
}
function s4(e) {
  return e.index;
}
function c4(e) {
  return e.nodes;
}
function f4(e) {
  return e.links;
}
function kp(e, t) {
  const r = e.get(t);
  if (!r) throw new Error("missing: " + t);
  return r;
}
function jp({ nodes: e }) {
  for (const t of e) {
    let r = t.y0, n = r;
    for (const i of t.sourceLinks)
      i.y0 = r + i.width / 2, r += i.width;
    for (const i of t.targetLinks)
      i.y1 = n + i.width / 2, n += i.width;
  }
}
function ZF() {
  let e = 0, t = 0, r = 1, n = 1, i = 24, a = 8, o, l = s4, u = u4, s, c, f = c4, d = f4, h = 6;
  function p() {
    const N = {
      nodes: f.apply(null, arguments),
      links: d.apply(null, arguments)
    };
    return y(N), g(N), m(N), x(N), A(N), jp(N), N;
  }
  p.update = function(N) {
    return jp(N), N;
  }, p.nodeId = function(N) {
    return arguments.length ? (l = typeof N == "function" ? N : ya(N), p) : l;
  }, p.nodeAlign = function(N) {
    return arguments.length ? (u = typeof N == "function" ? N : ya(N), p) : u;
  }, p.nodeSort = function(N) {
    return arguments.length ? (s = N, p) : s;
  }, p.nodeWidth = function(N) {
    return arguments.length ? (i = +N, p) : i;
  }, p.nodePadding = function(N) {
    return arguments.length ? (a = o = +N, p) : a;
  }, p.nodes = function(N) {
    return arguments.length ? (f = typeof N == "function" ? N : ya(N), p) : f;
  }, p.links = function(N) {
    return arguments.length ? (d = typeof N == "function" ? N : ya(N), p) : d;
  }, p.linkSort = function(N) {
    return arguments.length ? (c = N, p) : c;
  }, p.size = function(N) {
    return arguments.length ? (e = t = 0, r = +N[0], n = +N[1], p) : [r - e, n - t];
  }, p.extent = function(N) {
    return arguments.length ? (e = +N[0][0], r = +N[1][0], t = +N[0][1], n = +N[1][1], p) : [[e, t], [r, n]];
  }, p.iterations = function(N) {
    return arguments.length ? (h = +N, p) : h;
  };
  function y({ nodes: N, links: U }) {
    for (const [b, w] of N.entries())
      w.index = b, w.sourceLinks = [], w.targetLinks = [];
    const K = new Map(N.map((b, w) => [l(b, w, N), b]));
    for (const [b, w] of U.entries()) {
      w.index = b;
      let { source: E, target: S } = w;
      typeof E != "object" && (E = w.source = kp(K, E)), typeof S != "object" && (S = w.target = kp(K, S)), E.sourceLinks.push(w), S.targetLinks.push(w);
    }
    if (c != null) for (const { sourceLinks: b, targetLinks: w } of N)
      b.sort(c), w.sort(c);
  }
  function g({ nodes: N }) {
    for (const U of N) U.value = U.fixedValue === void 0 ? Math.max(iu(U.sourceLinks, au), iu(U.targetLinks, au)) : U.fixedValue;
  }
  function m({ nodes: N }) {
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
    const U = Ap(N, (w) => w.depth) + 1, K = (r - e - i) / (U - 1), b = new Array(U);
    for (const w of N) {
      const E = Math.max(0, Math.min(U - 1, Math.floor(u.call(null, w, U))));
      w.layer = E, w.x0 = e + E * K, w.x1 = w.x0 + i, b[E] ? b[E].push(w) : b[E] = [w];
    }
    if (s) for (const w of b) w.sort(s);
    return b;
  }
  function P(N) {
    const U = E1(N, (K) => (n - t - (K.length - 1) * o) / iu(K, au));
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
    o = Math.min(a, (n - t) / (Ap(U, (K) => K.length) - 1)), P(U);
    for (let K = 0; K < h; ++K) {
      const b = Math.pow(0.99, K), w = Math.max(1 - b, (K + 1) / h);
      j(U, b, w), O(U, b, w);
    }
  }
  function O(N, U, K) {
    for (let b = 1, w = N.length; b < w; ++b) {
      const E = N[b];
      for (const S of E) {
        let C = 0, k = 0;
        for (const { source: z, value: q } of S.targetLinks) {
          let X = q * (S.layer - z.layer);
          C += $(z, S) * X, k += X;
        }
        if (!(k > 0)) continue;
        let R = (C / k - S.y0) * U;
        S.y0 += R, S.y1 += R, D(S);
      }
      s === void 0 && E.sort(So), M(E, K);
    }
  }
  function j(N, U, K) {
    for (let b = N.length - 2; b >= 0; --b) {
      const w = N[b];
      for (const E of w) {
        let S = 0, C = 0;
        for (const { target: R, value: z } of E.sourceLinks) {
          let q = z * (R.layer - E.layer);
          S += W(E, R) * q, C += q;
        }
        if (!(C > 0)) continue;
        let k = (S / C - E.y0) * U;
        E.y0 += k, E.y1 += k, D(E);
      }
      s === void 0 && w.sort(So), M(w, K);
    }
  }
  function M(N, U) {
    const K = N.length >> 1, b = N[K];
    F(N, b.y0 - o, K - 1, U), T(N, b.y1 + o, K + 1, U), F(N, n, N.length - 1, U), T(N, t, 0, U);
  }
  function T(N, U, K, b) {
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
      for (const { source: { sourceLinks: K } } of U) K.sort(Ep);
      for (const { target: { targetLinks: K } } of N) K.sort(Sp);
    }
  }
  function L(N) {
    if (c === void 0) for (const { sourceLinks: U, targetLinks: K } of N)
      U.sort(Ep), K.sort(Sp);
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
  return p;
}
var is = Math.PI, as = 2 * is, Cr = 1e-6, d4 = as - Cr;
function os() {
  this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "";
}
function k1() {
  return new os();
}
os.prototype = k1.prototype = {
  constructor: os,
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
    else if (f > Cr) if (!(Math.abs(c * l - u * s) > Cr) || !i) this._ += "L" + (this._x1 = e) + "," + (this._y1 = t);
    else {
      var d = r - a, h = n - o, p = l * l + u * u, y = d * d + h * h, g = Math.sqrt(p), m = Math.sqrt(f), x = i * Math.tan((is - Math.acos((p + f - y) / (2 * g * m))) / 2), _ = x / m, P = x / g;
      Math.abs(_ - 1) > Cr && (this._ += "L" + (e + _ * s) + "," + (t + _ * c)), this._ += "A" + i + "," + i + ",0,0," + +(c * d > s * h) + "," + (this._x1 = e + P * l) + "," + (this._y1 = t + P * u);
    }
  },
  arc: function(e, t, r, n, i, a) {
    e = +e, t = +t, r = +r, a = !!a;
    var o = r * Math.cos(n), l = r * Math.sin(n), u = e + o, s = t + l, c = 1 ^ a, f = a ? n - i : i - n;
    if (r < 0) throw new Error("negative radius: " + r);
    this._x1 === null ? this._ += "M" + u + "," + s : (Math.abs(this._x1 - u) > Cr || Math.abs(this._y1 - s) > Cr) && (this._ += "L" + u + "," + s), r && (f < 0 && (f = f % as + as), f > d4 ? this._ += "A" + r + "," + r + ",0,1," + c + "," + (e - o) + "," + (t - l) + "A" + r + "," + r + ",0,1," + c + "," + (this._x1 = u) + "," + (this._y1 = s) : f > Cr && (this._ += "A" + r + "," + r + ",0," + +(f >= is) + "," + c + "," + (this._x1 = e + r * Math.cos(i)) + "," + (this._y1 = t + r * Math.sin(i))));
  },
  rect: function(e, t, r, n) {
    this._ += "M" + (this._x0 = this._x1 = +e) + "," + (this._y0 = this._y1 = +t) + "h" + +r + "v" + +n + "h" + -r + "Z";
  },
  toString: function() {
    return this._;
  }
};
function Cp(e) {
  return function() {
    return e;
  };
}
function v4(e) {
  return e[0];
}
function h4(e) {
  return e[1];
}
var p4 = Array.prototype.slice;
function m4(e) {
  return e.source;
}
function y4(e) {
  return e.target;
}
function g4(e) {
  var t = m4, r = y4, n = v4, i = h4, a = null;
  function o() {
    var l, u = p4.call(arguments), s = t.apply(this, u), c = r.apply(this, u);
    if (a || (a = l = k1()), e(a, +n.apply(this, (u[0] = s, u)), +i.apply(this, u), +n.apply(this, (u[0] = c, u)), +i.apply(this, u)), l) return a = null, l + "" || null;
  }
  return o.source = function(l) {
    return arguments.length ? (t = l, o) : t;
  }, o.target = function(l) {
    return arguments.length ? (r = l, o) : r;
  }, o.x = function(l) {
    return arguments.length ? (n = typeof l == "function" ? l : Cp(+l), o) : n;
  }, o.y = function(l) {
    return arguments.length ? (i = typeof l == "function" ? l : Cp(+l), o) : i;
  }, o.context = function(l) {
    return arguments.length ? (a = l ?? null, o) : a;
  }, o;
}
function b4(e, t, r, n, i) {
  e.moveTo(t, r), e.bezierCurveTo(t = (t + n) / 2, r, t, i, n, i);
}
function w4() {
  return g4(b4);
}
function x4(e) {
  return [e.source.x1, e.y0];
}
function _4(e) {
  return [e.target.x0, e.y1];
}
function QF() {
  return w4().source(x4).target(_4);
}
export {
  tv as $,
  yl as A,
  DE as B,
  iL as C,
  jo as Ct,
  dT as D,
  ne as Dt,
  jT as E,
  T1 as Et,
  $E as F,
  Tr as G,
  Li as H,
  ao as I,
  Zs as J,
  io as K,
  LE as L,
  Zk as M,
  Sg as N,
  $M as O,
  lc as P,
  rv as Q,
  ul as R,
  $L as S,
  Bp as St,
  KD as T,
  N1 as Tt,
  ac as U,
  NE as V,
  nc as W,
  Vs as X,
  F4 as Y,
  Hs as Z,
  RF as _,
  xw as _t,
  YF as a,
  Sw as at,
  o3 as b,
  lw as bt,
  HF as c,
  Pw as ct,
  UF as d,
  M4 as dt,
  IO as et,
  WF as f,
  I4 as ft,
  BF as g,
  _w as gt,
  zF as h,
  k4 as ht,
  u4 as i,
  Ew as it,
  _F as j,
  cr as k,
  S1 as l,
  D4 as lt,
  FF as m,
  j4 as mt,
  ZF as n,
  jw as nt,
  GF as o,
  Ow as ot,
  KF as p,
  C4 as pt,
  fg as q,
  XF as r,
  kw as rt,
  VF as s,
  Aw as st,
  QF as t,
  N4 as tt,
  qF as u,
  T4 as ut,
  T3 as v,
  ww as vt,
  XN as w,
  A4 as wt,
  cR as x,
  E4 as xt,
  x3 as y,
  ow as yt,
  Sn as z
};

//# sourceMappingURL=recharts.js.map