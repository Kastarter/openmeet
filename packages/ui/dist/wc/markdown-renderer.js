import { a as $t, r as or, t as Qe } from "./rolldown-runtime.js";
import { i as Ii, t as Ai } from "./vendor/react.js";
import { n as Q } from "./utils.js";
import { t as Ti } from "./syntax-highlight.js";
import { t as sn } from "./katex.js";
function cn(e) {
  const t = [], n = String(e || "");
  let r = n.indexOf(","), i = 0, l = !1;
  for (; !l; ) {
    r === -1 && (r = n.length, l = !0);
    const o = n.slice(i, r).trim();
    (o || !l) && t.push(o), i = r + 1, r = n.indexOf(",", i);
  }
  return t;
}
function Fi(e, t) {
  const n = t || {};
  return (e[e.length - 1] === "" ? [...e, ""] : e).join((n.padRight ? " " : "") + "," + (n.padLeft === !1 ? "" : " ")).trim();
}
var Pi = /^[$_\p{ID_Start}][$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, zi = /^[$_\p{ID_Start}][-$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, Li = {};
function fn(e, t) {
  return ((t || Li).jsx ? zi : Pi).test(e);
}
var Di = /[ \t\n\f\r]/g;
function Mi(e) {
  return typeof e == "object" ? e.type === "text" ? hn(e.value) : !1 : hn(e);
}
function hn(e) {
  return e.replace(Di, "") === "";
}
var Ke = class {
  constructor(e, t, n) {
    this.normal = t, this.property = e, n && (this.space = n);
  }
};
Ke.prototype.normal = {};
Ke.prototype.property = {};
Ke.prototype.space = void 0;
function ar(e, t) {
  const n = {}, r = {};
  for (const i of e)
    Object.assign(n, i.property), Object.assign(r, i.normal);
  return new Ke(n, r, t);
}
function Ge(e) {
  return e.toLowerCase();
}
var le = class {
  constructor(e, t) {
    this.attribute = t, this.property = e;
  }
};
le.prototype.attribute = "";
le.prototype.booleanish = !1;
le.prototype.boolean = !1;
le.prototype.commaOrSpaceSeparated = !1;
le.prototype.commaSeparated = !1;
le.prototype.defined = !1;
le.prototype.mustUseProperty = !1;
le.prototype.number = !1;
le.prototype.overloadedBoolean = !1;
le.prototype.property = "";
le.prototype.spaceSeparated = !1;
le.prototype.space = void 0;
var Pt = /* @__PURE__ */ or({
  boolean: () => O,
  booleanish: () => K,
  commaOrSpaceSeparated: () => ae,
  commaSeparated: () => _e,
  number: () => S,
  overloadedBoolean: () => zt,
  spaceSeparated: () => V
}), Ni = 0, O = Te(), K = Te(), zt = Te(), S = Te(), V = Te(), _e = Te(), ae = Te();
function Te() {
  return 2 ** ++Ni;
}
var mt = Object.keys(Pt), Ht = class extends le {
  constructor(e, t, n, r) {
    let i = -1;
    if (super(e, t), pn(this, "space", r), typeof n == "number") for (; ++i < mt.length; ) {
      const l = mt[i];
      pn(this, mt[i], (n & Pt[l]) === Pt[l]);
    }
  }
};
Ht.prototype.defined = !0;
function pn(e, t, n) {
  n && (e[t] = n);
}
function Re(e) {
  const t = {}, n = {};
  for (const [r, i] of Object.entries(e.properties)) {
    const l = new Ht(r, e.transform(e.attributes || {}, r), i, e.space);
    e.mustUseProperty && e.mustUseProperty.includes(r) && (l.mustUseProperty = !0), t[r] = l, n[Ge(r)] = r, n[Ge(l.attribute)] = r;
  }
  return new Ke(t, n, e.space);
}
var ur = Re({
  properties: {
    ariaActiveDescendant: null,
    ariaAtomic: K,
    ariaAutoComplete: null,
    ariaBusy: K,
    ariaChecked: K,
    ariaColCount: S,
    ariaColIndex: S,
    ariaColSpan: S,
    ariaControls: V,
    ariaCurrent: null,
    ariaDescribedBy: V,
    ariaDetails: null,
    ariaDisabled: K,
    ariaDropEffect: V,
    ariaErrorMessage: null,
    ariaExpanded: K,
    ariaFlowTo: V,
    ariaGrabbed: K,
    ariaHasPopup: null,
    ariaHidden: K,
    ariaInvalid: null,
    ariaKeyShortcuts: null,
    ariaLabel: null,
    ariaLabelledBy: V,
    ariaLevel: S,
    ariaLive: null,
    ariaModal: K,
    ariaMultiLine: K,
    ariaMultiSelectable: K,
    ariaOrientation: null,
    ariaOwns: V,
    ariaPlaceholder: null,
    ariaPosInSet: S,
    ariaPressed: K,
    ariaReadOnly: K,
    ariaRelevant: null,
    ariaRequired: K,
    ariaRoleDescription: V,
    ariaRowCount: S,
    ariaRowIndex: S,
    ariaRowSpan: S,
    ariaSelected: K,
    ariaSetSize: S,
    ariaSort: null,
    ariaValueMax: S,
    ariaValueMin: S,
    ariaValueNow: S,
    ariaValueText: null,
    role: null
  },
  transform(e, t) {
    return t === "role" ? t : "aria-" + t.slice(4).toLowerCase();
  }
});
function sr(e, t) {
  return t in e ? e[t] : t;
}
function cr(e, t) {
  return sr(e, t.toLowerCase());
}
var _i = Re({
  attributes: {
    acceptcharset: "accept-charset",
    classname: "class",
    htmlfor: "for",
    httpequiv: "http-equiv"
  },
  mustUseProperty: [
    "checked",
    "multiple",
    "muted",
    "selected"
  ],
  properties: {
    abbr: null,
    accept: _e,
    acceptCharset: V,
    accessKey: V,
    action: null,
    allow: null,
    allowFullScreen: O,
    allowPaymentRequest: O,
    allowUserMedia: O,
    alt: null,
    as: null,
    async: O,
    autoCapitalize: null,
    autoComplete: V,
    autoFocus: O,
    autoPlay: O,
    blocking: V,
    capture: null,
    charSet: null,
    checked: O,
    cite: null,
    className: V,
    cols: S,
    colSpan: null,
    content: null,
    contentEditable: K,
    controls: O,
    controlsList: V,
    coords: S | _e,
    crossOrigin: null,
    data: null,
    dateTime: null,
    decoding: null,
    default: O,
    defer: O,
    dir: null,
    dirName: null,
    disabled: O,
    download: zt,
    draggable: K,
    encType: null,
    enterKeyHint: null,
    fetchPriority: null,
    form: null,
    formAction: null,
    formEncType: null,
    formMethod: null,
    formNoValidate: O,
    formTarget: null,
    headers: V,
    height: S,
    hidden: zt,
    high: S,
    href: null,
    hrefLang: null,
    htmlFor: V,
    httpEquiv: V,
    id: null,
    imageSizes: null,
    imageSrcSet: null,
    inert: O,
    inputMode: null,
    integrity: null,
    is: null,
    isMap: O,
    itemId: null,
    itemProp: V,
    itemRef: V,
    itemScope: O,
    itemType: V,
    kind: null,
    label: null,
    lang: null,
    language: null,
    list: null,
    loading: null,
    loop: O,
    low: S,
    manifest: null,
    max: null,
    maxLength: S,
    media: null,
    method: null,
    min: null,
    minLength: S,
    multiple: O,
    muted: O,
    name: null,
    nonce: null,
    noModule: O,
    noValidate: O,
    onAbort: null,
    onAfterPrint: null,
    onAuxClick: null,
    onBeforeMatch: null,
    onBeforePrint: null,
    onBeforeToggle: null,
    onBeforeUnload: null,
    onBlur: null,
    onCancel: null,
    onCanPlay: null,
    onCanPlayThrough: null,
    onChange: null,
    onClick: null,
    onClose: null,
    onContextLost: null,
    onContextMenu: null,
    onContextRestored: null,
    onCopy: null,
    onCueChange: null,
    onCut: null,
    onDblClick: null,
    onDrag: null,
    onDragEnd: null,
    onDragEnter: null,
    onDragExit: null,
    onDragLeave: null,
    onDragOver: null,
    onDragStart: null,
    onDrop: null,
    onDurationChange: null,
    onEmptied: null,
    onEnded: null,
    onError: null,
    onFocus: null,
    onFormData: null,
    onHashChange: null,
    onInput: null,
    onInvalid: null,
    onKeyDown: null,
    onKeyPress: null,
    onKeyUp: null,
    onLanguageChange: null,
    onLoad: null,
    onLoadedData: null,
    onLoadedMetadata: null,
    onLoadEnd: null,
    onLoadStart: null,
    onMessage: null,
    onMessageError: null,
    onMouseDown: null,
    onMouseEnter: null,
    onMouseLeave: null,
    onMouseMove: null,
    onMouseOut: null,
    onMouseOver: null,
    onMouseUp: null,
    onOffline: null,
    onOnline: null,
    onPageHide: null,
    onPageShow: null,
    onPaste: null,
    onPause: null,
    onPlay: null,
    onPlaying: null,
    onPopState: null,
    onProgress: null,
    onRateChange: null,
    onRejectionHandled: null,
    onReset: null,
    onResize: null,
    onScroll: null,
    onScrollEnd: null,
    onSecurityPolicyViolation: null,
    onSeeked: null,
    onSeeking: null,
    onSelect: null,
    onSlotChange: null,
    onStalled: null,
    onStorage: null,
    onSubmit: null,
    onSuspend: null,
    onTimeUpdate: null,
    onToggle: null,
    onUnhandledRejection: null,
    onUnload: null,
    onVolumeChange: null,
    onWaiting: null,
    onWheel: null,
    open: O,
    optimum: S,
    pattern: null,
    ping: V,
    placeholder: null,
    playsInline: O,
    popover: null,
    popoverTarget: null,
    popoverTargetAction: null,
    poster: null,
    preload: null,
    readOnly: O,
    referrerPolicy: null,
    rel: V,
    required: O,
    reversed: O,
    rows: S,
    rowSpan: S,
    sandbox: V,
    scope: null,
    scoped: O,
    seamless: O,
    selected: O,
    shadowRootClonable: O,
    shadowRootDelegatesFocus: O,
    shadowRootMode: null,
    shape: null,
    size: S,
    sizes: null,
    slot: null,
    span: S,
    spellCheck: K,
    src: null,
    srcDoc: null,
    srcLang: null,
    srcSet: null,
    start: S,
    step: null,
    style: null,
    tabIndex: S,
    target: null,
    title: null,
    translate: null,
    type: null,
    typeMustMatch: O,
    useMap: null,
    value: K,
    width: S,
    wrap: null,
    writingSuggestions: null,
    align: null,
    aLink: null,
    archive: V,
    axis: null,
    background: null,
    bgColor: null,
    border: S,
    borderColor: null,
    bottomMargin: S,
    cellPadding: null,
    cellSpacing: null,
    char: null,
    charOff: null,
    classId: null,
    clear: null,
    code: null,
    codeBase: null,
    codeType: null,
    color: null,
    compact: O,
    declare: O,
    event: null,
    face: null,
    frame: null,
    frameBorder: null,
    hSpace: S,
    leftMargin: S,
    link: null,
    longDesc: null,
    lowSrc: null,
    marginHeight: S,
    marginWidth: S,
    noResize: O,
    noHref: O,
    noShade: O,
    noWrap: O,
    object: null,
    profile: null,
    prompt: null,
    rev: null,
    rightMargin: S,
    rules: null,
    scheme: null,
    scrolling: K,
    standby: null,
    summary: null,
    text: null,
    topMargin: S,
    valueType: null,
    version: null,
    vAlign: null,
    vLink: null,
    vSpace: S,
    allowTransparency: null,
    autoCorrect: null,
    autoSave: null,
    disablePictureInPicture: O,
    disableRemotePlayback: O,
    prefix: null,
    property: null,
    results: S,
    security: null,
    unselectable: null
  },
  space: "html",
  transform: cr
}), Oi = Re({
  attributes: {
    accentHeight: "accent-height",
    alignmentBaseline: "alignment-baseline",
    arabicForm: "arabic-form",
    baselineShift: "baseline-shift",
    capHeight: "cap-height",
    className: "class",
    clipPath: "clip-path",
    clipRule: "clip-rule",
    colorInterpolation: "color-interpolation",
    colorInterpolationFilters: "color-interpolation-filters",
    colorProfile: "color-profile",
    colorRendering: "color-rendering",
    crossOrigin: "crossorigin",
    dataType: "datatype",
    dominantBaseline: "dominant-baseline",
    enableBackground: "enable-background",
    fillOpacity: "fill-opacity",
    fillRule: "fill-rule",
    floodColor: "flood-color",
    floodOpacity: "flood-opacity",
    fontFamily: "font-family",
    fontSize: "font-size",
    fontSizeAdjust: "font-size-adjust",
    fontStretch: "font-stretch",
    fontStyle: "font-style",
    fontVariant: "font-variant",
    fontWeight: "font-weight",
    glyphName: "glyph-name",
    glyphOrientationHorizontal: "glyph-orientation-horizontal",
    glyphOrientationVertical: "glyph-orientation-vertical",
    hrefLang: "hreflang",
    horizAdvX: "horiz-adv-x",
    horizOriginX: "horiz-origin-x",
    horizOriginY: "horiz-origin-y",
    imageRendering: "image-rendering",
    letterSpacing: "letter-spacing",
    lightingColor: "lighting-color",
    markerEnd: "marker-end",
    markerMid: "marker-mid",
    markerStart: "marker-start",
    navDown: "nav-down",
    navDownLeft: "nav-down-left",
    navDownRight: "nav-down-right",
    navLeft: "nav-left",
    navNext: "nav-next",
    navPrev: "nav-prev",
    navRight: "nav-right",
    navUp: "nav-up",
    navUpLeft: "nav-up-left",
    navUpRight: "nav-up-right",
    onAbort: "onabort",
    onActivate: "onactivate",
    onAfterPrint: "onafterprint",
    onBeforePrint: "onbeforeprint",
    onBegin: "onbegin",
    onCancel: "oncancel",
    onCanPlay: "oncanplay",
    onCanPlayThrough: "oncanplaythrough",
    onChange: "onchange",
    onClick: "onclick",
    onClose: "onclose",
    onCopy: "oncopy",
    onCueChange: "oncuechange",
    onCut: "oncut",
    onDblClick: "ondblclick",
    onDrag: "ondrag",
    onDragEnd: "ondragend",
    onDragEnter: "ondragenter",
    onDragExit: "ondragexit",
    onDragLeave: "ondragleave",
    onDragOver: "ondragover",
    onDragStart: "ondragstart",
    onDrop: "ondrop",
    onDurationChange: "ondurationchange",
    onEmptied: "onemptied",
    onEnd: "onend",
    onEnded: "onended",
    onError: "onerror",
    onFocus: "onfocus",
    onFocusIn: "onfocusin",
    onFocusOut: "onfocusout",
    onHashChange: "onhashchange",
    onInput: "oninput",
    onInvalid: "oninvalid",
    onKeyDown: "onkeydown",
    onKeyPress: "onkeypress",
    onKeyUp: "onkeyup",
    onLoad: "onload",
    onLoadedData: "onloadeddata",
    onLoadedMetadata: "onloadedmetadata",
    onLoadStart: "onloadstart",
    onMessage: "onmessage",
    onMouseDown: "onmousedown",
    onMouseEnter: "onmouseenter",
    onMouseLeave: "onmouseleave",
    onMouseMove: "onmousemove",
    onMouseOut: "onmouseout",
    onMouseOver: "onmouseover",
    onMouseUp: "onmouseup",
    onMouseWheel: "onmousewheel",
    onOffline: "onoffline",
    onOnline: "ononline",
    onPageHide: "onpagehide",
    onPageShow: "onpageshow",
    onPaste: "onpaste",
    onPause: "onpause",
    onPlay: "onplay",
    onPlaying: "onplaying",
    onPopState: "onpopstate",
    onProgress: "onprogress",
    onRateChange: "onratechange",
    onRepeat: "onrepeat",
    onReset: "onreset",
    onResize: "onresize",
    onScroll: "onscroll",
    onSeeked: "onseeked",
    onSeeking: "onseeking",
    onSelect: "onselect",
    onShow: "onshow",
    onStalled: "onstalled",
    onStorage: "onstorage",
    onSubmit: "onsubmit",
    onSuspend: "onsuspend",
    onTimeUpdate: "ontimeupdate",
    onToggle: "ontoggle",
    onUnload: "onunload",
    onVolumeChange: "onvolumechange",
    onWaiting: "onwaiting",
    onZoom: "onzoom",
    overlinePosition: "overline-position",
    overlineThickness: "overline-thickness",
    paintOrder: "paint-order",
    panose1: "panose-1",
    pointerEvents: "pointer-events",
    referrerPolicy: "referrerpolicy",
    renderingIntent: "rendering-intent",
    shapeRendering: "shape-rendering",
    stopColor: "stop-color",
    stopOpacity: "stop-opacity",
    strikethroughPosition: "strikethrough-position",
    strikethroughThickness: "strikethrough-thickness",
    strokeDashArray: "stroke-dasharray",
    strokeDashOffset: "stroke-dashoffset",
    strokeLineCap: "stroke-linecap",
    strokeLineJoin: "stroke-linejoin",
    strokeMiterLimit: "stroke-miterlimit",
    strokeOpacity: "stroke-opacity",
    strokeWidth: "stroke-width",
    tabIndex: "tabindex",
    textAnchor: "text-anchor",
    textDecoration: "text-decoration",
    textRendering: "text-rendering",
    transformOrigin: "transform-origin",
    typeOf: "typeof",
    underlinePosition: "underline-position",
    underlineThickness: "underline-thickness",
    unicodeBidi: "unicode-bidi",
    unicodeRange: "unicode-range",
    unitsPerEm: "units-per-em",
    vAlphabetic: "v-alphabetic",
    vHanging: "v-hanging",
    vIdeographic: "v-ideographic",
    vMathematical: "v-mathematical",
    vectorEffect: "vector-effect",
    vertAdvY: "vert-adv-y",
    vertOriginX: "vert-origin-x",
    vertOriginY: "vert-origin-y",
    wordSpacing: "word-spacing",
    writingMode: "writing-mode",
    xHeight: "x-height",
    playbackOrder: "playbackorder",
    timelineBegin: "timelinebegin"
  },
  properties: {
    about: ae,
    accentHeight: S,
    accumulate: null,
    additive: null,
    alignmentBaseline: null,
    alphabetic: S,
    amplitude: S,
    arabicForm: null,
    ascent: S,
    attributeName: null,
    attributeType: null,
    azimuth: S,
    bandwidth: null,
    baselineShift: null,
    baseFrequency: null,
    baseProfile: null,
    bbox: null,
    begin: null,
    bias: S,
    by: null,
    calcMode: null,
    capHeight: S,
    className: V,
    clip: null,
    clipPath: null,
    clipPathUnits: null,
    clipRule: null,
    color: null,
    colorInterpolation: null,
    colorInterpolationFilters: null,
    colorProfile: null,
    colorRendering: null,
    content: null,
    contentScriptType: null,
    contentStyleType: null,
    crossOrigin: null,
    cursor: null,
    cx: null,
    cy: null,
    d: null,
    dataType: null,
    defaultAction: null,
    descent: S,
    diffuseConstant: S,
    direction: null,
    display: null,
    dur: null,
    divisor: S,
    dominantBaseline: null,
    download: O,
    dx: null,
    dy: null,
    edgeMode: null,
    editable: null,
    elevation: S,
    enableBackground: null,
    end: null,
    event: null,
    exponent: S,
    externalResourcesRequired: null,
    fill: null,
    fillOpacity: S,
    fillRule: null,
    filter: null,
    filterRes: null,
    filterUnits: null,
    floodColor: null,
    floodOpacity: null,
    focusable: null,
    focusHighlight: null,
    fontFamily: null,
    fontSize: null,
    fontSizeAdjust: null,
    fontStretch: null,
    fontStyle: null,
    fontVariant: null,
    fontWeight: null,
    format: null,
    fr: null,
    from: null,
    fx: null,
    fy: null,
    g1: _e,
    g2: _e,
    glyphName: _e,
    glyphOrientationHorizontal: null,
    glyphOrientationVertical: null,
    glyphRef: null,
    gradientTransform: null,
    gradientUnits: null,
    handler: null,
    hanging: S,
    hatchContentUnits: null,
    hatchUnits: null,
    height: null,
    href: null,
    hrefLang: null,
    horizAdvX: S,
    horizOriginX: S,
    horizOriginY: S,
    id: null,
    ideographic: S,
    imageRendering: null,
    initialVisibility: null,
    in: null,
    in2: null,
    intercept: S,
    k: S,
    k1: S,
    k2: S,
    k3: S,
    k4: S,
    kernelMatrix: ae,
    kernelUnitLength: null,
    keyPoints: null,
    keySplines: null,
    keyTimes: null,
    kerning: null,
    lang: null,
    lengthAdjust: null,
    letterSpacing: null,
    lightingColor: null,
    limitingConeAngle: S,
    local: null,
    markerEnd: null,
    markerMid: null,
    markerStart: null,
    markerHeight: null,
    markerUnits: null,
    markerWidth: null,
    mask: null,
    maskContentUnits: null,
    maskUnits: null,
    mathematical: null,
    max: null,
    media: null,
    mediaCharacterEncoding: null,
    mediaContentEncodings: null,
    mediaSize: S,
    mediaTime: null,
    method: null,
    min: null,
    mode: null,
    name: null,
    navDown: null,
    navDownLeft: null,
    navDownRight: null,
    navLeft: null,
    navNext: null,
    navPrev: null,
    navRight: null,
    navUp: null,
    navUpLeft: null,
    navUpRight: null,
    numOctaves: null,
    observer: null,
    offset: null,
    onAbort: null,
    onActivate: null,
    onAfterPrint: null,
    onBeforePrint: null,
    onBegin: null,
    onCancel: null,
    onCanPlay: null,
    onCanPlayThrough: null,
    onChange: null,
    onClick: null,
    onClose: null,
    onCopy: null,
    onCueChange: null,
    onCut: null,
    onDblClick: null,
    onDrag: null,
    onDragEnd: null,
    onDragEnter: null,
    onDragExit: null,
    onDragLeave: null,
    onDragOver: null,
    onDragStart: null,
    onDrop: null,
    onDurationChange: null,
    onEmptied: null,
    onEnd: null,
    onEnded: null,
    onError: null,
    onFocus: null,
    onFocusIn: null,
    onFocusOut: null,
    onHashChange: null,
    onInput: null,
    onInvalid: null,
    onKeyDown: null,
    onKeyPress: null,
    onKeyUp: null,
    onLoad: null,
    onLoadedData: null,
    onLoadedMetadata: null,
    onLoadStart: null,
    onMessage: null,
    onMouseDown: null,
    onMouseEnter: null,
    onMouseLeave: null,
    onMouseMove: null,
    onMouseOut: null,
    onMouseOver: null,
    onMouseUp: null,
    onMouseWheel: null,
    onOffline: null,
    onOnline: null,
    onPageHide: null,
    onPageShow: null,
    onPaste: null,
    onPause: null,
    onPlay: null,
    onPlaying: null,
    onPopState: null,
    onProgress: null,
    onRateChange: null,
    onRepeat: null,
    onReset: null,
    onResize: null,
    onScroll: null,
    onSeeked: null,
    onSeeking: null,
    onSelect: null,
    onShow: null,
    onStalled: null,
    onStorage: null,
    onSubmit: null,
    onSuspend: null,
    onTimeUpdate: null,
    onToggle: null,
    onUnload: null,
    onVolumeChange: null,
    onWaiting: null,
    onZoom: null,
    opacity: null,
    operator: null,
    order: null,
    orient: null,
    orientation: null,
    origin: null,
    overflow: null,
    overlay: null,
    overlinePosition: S,
    overlineThickness: S,
    paintOrder: null,
    panose1: null,
    path: null,
    pathLength: S,
    patternContentUnits: null,
    patternTransform: null,
    patternUnits: null,
    phase: null,
    ping: V,
    pitch: null,
    playbackOrder: null,
    pointerEvents: null,
    points: null,
    pointsAtX: S,
    pointsAtY: S,
    pointsAtZ: S,
    preserveAlpha: null,
    preserveAspectRatio: null,
    primitiveUnits: null,
    propagate: null,
    property: ae,
    r: null,
    radius: null,
    referrerPolicy: null,
    refX: null,
    refY: null,
    rel: ae,
    rev: ae,
    renderingIntent: null,
    repeatCount: null,
    repeatDur: null,
    requiredExtensions: ae,
    requiredFeatures: ae,
    requiredFonts: ae,
    requiredFormats: ae,
    resource: null,
    restart: null,
    result: null,
    rotate: null,
    rx: null,
    ry: null,
    scale: null,
    seed: null,
    shapeRendering: null,
    side: null,
    slope: null,
    snapshotTime: null,
    specularConstant: S,
    specularExponent: S,
    spreadMethod: null,
    spacing: null,
    startOffset: null,
    stdDeviation: null,
    stemh: null,
    stemv: null,
    stitchTiles: null,
    stopColor: null,
    stopOpacity: null,
    strikethroughPosition: S,
    strikethroughThickness: S,
    string: null,
    stroke: null,
    strokeDashArray: ae,
    strokeDashOffset: null,
    strokeLineCap: null,
    strokeLineJoin: null,
    strokeMiterLimit: S,
    strokeOpacity: S,
    strokeWidth: null,
    style: null,
    surfaceScale: S,
    syncBehavior: null,
    syncBehaviorDefault: null,
    syncMaster: null,
    syncTolerance: null,
    syncToleranceDefault: null,
    systemLanguage: ae,
    tabIndex: S,
    tableValues: null,
    target: null,
    targetX: S,
    targetY: S,
    textAnchor: null,
    textDecoration: null,
    textRendering: null,
    textLength: null,
    timelineBegin: null,
    title: null,
    transformBehavior: null,
    type: null,
    typeOf: ae,
    to: null,
    transform: null,
    transformOrigin: null,
    u1: null,
    u2: null,
    underlinePosition: S,
    underlineThickness: S,
    unicode: null,
    unicodeBidi: null,
    unicodeRange: null,
    unitsPerEm: S,
    values: null,
    vAlphabetic: S,
    vMathematical: S,
    vectorEffect: null,
    vHanging: S,
    vIdeographic: S,
    version: null,
    vertAdvY: S,
    vertOriginX: S,
    vertOriginY: S,
    viewBox: null,
    viewTarget: null,
    visibility: null,
    width: null,
    widths: null,
    wordSpacing: null,
    writingMode: null,
    x: null,
    x1: null,
    x2: null,
    xChannelSelector: null,
    xHeight: S,
    y: null,
    y1: null,
    y2: null,
    yChannelSelector: null,
    z: null,
    zoomAndPan: null
  },
  space: "svg",
  transform: sr
}), fr = Re({
  properties: {
    xLinkActuate: null,
    xLinkArcRole: null,
    xLinkHref: null,
    xLinkRole: null,
    xLinkShow: null,
    xLinkTitle: null,
    xLinkType: null
  },
  space: "xlink",
  transform(e, t) {
    return "xlink:" + t.slice(5).toLowerCase();
  }
}), hr = Re({
  attributes: { xmlnsxlink: "xmlns:xlink" },
  properties: {
    xmlnsXLink: null,
    xmlns: null
  },
  space: "xmlns",
  transform: cr
}), pr = Re({
  properties: {
    xmlBase: null,
    xmlLang: null,
    xmlSpace: null
  },
  space: "xml",
  transform(e, t) {
    return "xml:" + t.slice(3).toLowerCase();
  }
}), Ri = {
  classId: "classID",
  dataType: "datatype",
  itemId: "itemID",
  strokeDashArray: "strokeDasharray",
  strokeDashOffset: "strokeDashoffset",
  strokeLineCap: "strokeLinecap",
  strokeLineJoin: "strokeLinejoin",
  strokeMiterLimit: "strokeMiterlimit",
  typeOf: "typeof",
  xLinkActuate: "xlinkActuate",
  xLinkArcRole: "xlinkArcrole",
  xLinkHref: "xlinkHref",
  xLinkRole: "xlinkRole",
  xLinkShow: "xlinkShow",
  xLinkTitle: "xlinkTitle",
  xLinkType: "xlinkType",
  xmlnsXLink: "xmlnsXlink"
}, Bi = /[A-Z]/g, mn = /-[a-z]/g, ji = /^data[-\w.:]+$/i;
function mr(e, t) {
  const n = Ge(t);
  let r = t, i = le;
  if (n in e.normal) return e.property[e.normal[n]];
  if (n.length > 4 && n.slice(0, 4) === "data" && ji.test(t)) {
    if (t.charAt(4) === "-") {
      const l = t.slice(5).replace(mn, Hi);
      r = "data" + l.charAt(0).toUpperCase() + l.slice(1);
    } else {
      const l = t.slice(4);
      if (!mn.test(l)) {
        let o = l.replace(Bi, $i);
        o.charAt(0) !== "-" && (o = "-" + o), t = "data" + o;
      }
    }
    i = Ht;
  }
  return new i(r, t);
}
function $i(e) {
  return "-" + e.toLowerCase();
}
function Hi(e) {
  return e.charAt(1).toUpperCase();
}
var gr = ar([
  ur,
  _i,
  fr,
  hr,
  pr
], "html"), ct = ar([
  ur,
  Oi,
  fr,
  hr,
  pr
], "svg");
function gn(e) {
  const t = String(e || "").trim();
  return t ? t.split(/[ \t\n\r\f]+/g) : [];
}
function qi(e) {
  return e.join(" ").trim();
}
var Ui = /* @__PURE__ */ Qe(((e, t) => {
  var n = /\/\*[^*]*\*+([^/*][^*]*\*+)*\//g, r = /\n/g, i = /^\s*/, l = /^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/, o = /^:\s*/, a = /^((?:'(?:\\'|.)*?'|"(?:\\"|.)*?"|\([^)]*?\)|[^};])+)/, u = /^[;\s]*/, s = /^\s+|\s+$/g, f = `
`, c = "/", p = "*", h = "", d = "comment", v = "declaration";
  function C(x, E) {
    if (typeof x != "string") throw new TypeError("First argument must be a string");
    if (!x) return [];
    E = E || {};
    var P = 1, L = 1;
    function w(M) {
      var z = M.match(r);
      z && (P += z.length);
      var X = M.lastIndexOf(f);
      L = ~X ? M.length - X : L + M.length;
    }
    function R() {
      var M = {
        line: P,
        column: L
      };
      return function(z) {
        return z.position = new H(M), T(), z;
      };
    }
    function H(M) {
      this.start = M, this.end = {
        line: P,
        column: L
      }, this.source = E.source;
    }
    H.prototype.content = x;
    function D(M) {
      var z = /* @__PURE__ */ new Error(E.source + ":" + P + ":" + L + ": " + M);
      if (z.reason = M, z.filename = E.source, z.line = P, z.column = L, z.source = x, !E.silent) throw z;
    }
    function k(M) {
      var z = M.exec(x);
      if (z) {
        var X = z[0];
        return w(X), x = x.slice(X.length), z;
      }
    }
    function T() {
      k(i);
    }
    function F(M) {
      var z;
      for (M = M || []; z = q(); ) z !== !1 && M.push(z);
      return M;
    }
    function q() {
      var M = R();
      if (!(c != x.charAt(0) || p != x.charAt(1))) {
        for (var z = 2; h != x.charAt(z) && (p != x.charAt(z) || c != x.charAt(z + 1)); ) ++z;
        if (z += 2, h === x.charAt(z - 1)) return D("End of comment missing");
        var X = x.slice(2, z - 2);
        return L += 2, w(X), x = x.slice(z), L += 2, M({
          type: d,
          comment: X
        });
      }
    }
    function W() {
      var M = R(), z = k(l);
      if (z) {
        if (q(), !k(o)) return D("property missing ':'");
        var X = k(a), fe = M({
          type: v,
          property: y(z[0].replace(n, h)),
          value: X ? y(X[0].replace(n, h)) : h
        });
        return k(u), fe;
      }
    }
    function $() {
      var M = [];
      F(M);
      for (var z; z = W(); ) z !== !1 && (M.push(z), F(M));
      return M;
    }
    return T(), $();
  }
  function y(x) {
    return x ? x.replace(s, h) : h;
  }
  t.exports = C;
})), Vi = /* @__PURE__ */ Qe(((e) => {
  var t = e && e.__importDefault || function(i) {
    return i && i.__esModule ? i : { default: i };
  };
  Object.defineProperty(e, "__esModule", { value: !0 }), e.default = r;
  var n = t(Ui());
  function r(i, l) {
    let o = null;
    if (!i || typeof i != "string") return o;
    const a = (0, n.default)(i), u = typeof l == "function";
    return a.forEach((s) => {
      if (s.type !== "declaration") return;
      const { property: f, value: c } = s;
      u ? l(f, c, s) : c && (o = o || {}, o[f] = c);
    }), o;
  }
})), Wi = /* @__PURE__ */ Qe(((e) => {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.camelCase = void 0;
  var t = /^--[a-zA-Z0-9_-]+$/, n = /-([a-z])/g, r = /^[^-]+$/, i = /^-(webkit|moz|ms|o|khtml)-/, l = /^-(ms)-/, o = function(f) {
    return !f || r.test(f) || t.test(f);
  }, a = function(f, c) {
    return c.toUpperCase();
  }, u = function(f, c) {
    return "".concat(c, "-");
  }, s = function(f, c) {
    return c === void 0 && (c = {}), o(f) ? f : (f = f.toLowerCase(), c.reactCompat ? f = f.replace(l, u) : f = f.replace(i, u), f.replace(n, a));
  };
  e.camelCase = s;
})), Gi = /* @__PURE__ */ Qe(((e, t) => {
  var n = (e && e.__importDefault || function(l) {
    return l && l.__esModule ? l : { default: l };
  })(Vi()), r = Wi();
  function i(l, o) {
    var a = {};
    return !l || typeof l != "string" || (0, n.default)(l, function(u, s) {
      u && s && (a[(0, r.camelCase)(u, o)] = s);
    }), a;
  }
  i.default = i, t.exports = i;
})), dr = yr("end"), qt = yr("start");
function yr(e) {
  return t;
  function t(n) {
    const r = n && n.position && n.position[e] || {};
    if (typeof r.line == "number" && r.line > 0 && typeof r.column == "number" && r.column > 0) return {
      line: r.line,
      column: r.column,
      offset: typeof r.offset == "number" && r.offset > -1 ? r.offset : void 0
    };
  }
}
function Yi(e) {
  const t = qt(e), n = dr(e);
  if (t && n) return {
    start: t,
    end: n
  };
}
function Ve(e) {
  return !e || typeof e != "object" ? "" : "position" in e || "type" in e ? dn(e.position) : "start" in e || "end" in e ? dn(e) : "line" in e || "column" in e ? Lt(e) : "";
}
function Lt(e) {
  return yn(e && e.line) + ":" + yn(e && e.column);
}
function dn(e) {
  return Lt(e && e.start) + "-" + Lt(e && e.end);
}
function yn(e) {
  return e && typeof e == "number" ? e : 1;
}
var te = class extends Error {
  constructor(e, t, n) {
    super(), typeof t == "string" && (n = t, t = void 0);
    let r = "", i = {}, l = !1;
    if (t && ("line" in t && "column" in t ? i = { place: t } : "start" in t && "end" in t ? i = { place: t } : "type" in t ? i = {
      ancestors: [t],
      place: t.position
    } : i = { ...t }), typeof e == "string" ? r = e : !i.cause && e && (l = !0, r = e.message, i.cause = e), !i.ruleId && !i.source && typeof n == "string") {
      const a = n.indexOf(":");
      a === -1 ? i.ruleId = n : (i.source = n.slice(0, a), i.ruleId = n.slice(a + 1));
    }
    if (!i.place && i.ancestors && i.ancestors) {
      const a = i.ancestors[i.ancestors.length - 1];
      a && (i.place = a.position);
    }
    const o = i.place && "start" in i.place ? i.place.start : i.place;
    this.ancestors = i.ancestors || void 0, this.cause = i.cause || void 0, this.column = o ? o.column : void 0, this.fatal = void 0, this.file = "", this.message = r, this.line = o ? o.line : void 0, this.name = Ve(i.place) || "1:1", this.place = i.place || void 0, this.reason = this.message, this.ruleId = i.ruleId || void 0, this.source = i.source || void 0, this.stack = l && i.cause && typeof i.cause.stack == "string" ? i.cause.stack : "", this.actual = void 0, this.expected = void 0, this.note = void 0, this.url = void 0;
  }
};
te.prototype.file = "";
te.prototype.name = "";
te.prototype.reason = "";
te.prototype.message = "";
te.prototype.stack = "";
te.prototype.column = void 0;
te.prototype.line = void 0;
te.prototype.ancestors = void 0;
te.prototype.cause = void 0;
te.prototype.fatal = void 0;
te.prototype.place = void 0;
te.prototype.ruleId = void 0;
te.prototype.source = void 0;
var Xi = /* @__PURE__ */ $t(Gi(), 1), Ut = {}.hasOwnProperty, Qi = /* @__PURE__ */ new Map(), Ki = /[A-Z]/g, Ji = /* @__PURE__ */ new Set([
  "table",
  "tbody",
  "thead",
  "tfoot",
  "tr"
]), Zi = /* @__PURE__ */ new Set(["td", "th"]);
function el(e, t) {
  if (!t || t.Fragment === void 0) throw new TypeError("Expected `Fragment` in options");
  const n = t.filePath || void 0;
  let r;
  if (t.development) {
    if (typeof t.jsxDEV != "function") throw new TypeError("Expected `jsxDEV` in options when `development: true`");
    r = ul(n, t.jsxDEV);
  } else {
    if (typeof t.jsx != "function") throw new TypeError("Expected `jsx` in production options");
    if (typeof t.jsxs != "function") throw new TypeError("Expected `jsxs` in production options");
    r = al(n, t.jsx, t.jsxs);
  }
  const i = {
    Fragment: t.Fragment,
    ancestors: [],
    components: t.components || {},
    create: r,
    elementAttributeNameCase: t.elementAttributeNameCase || "react",
    evaluater: t.createEvaluater ? t.createEvaluater() : void 0,
    filePath: n,
    ignoreInvalidStyle: t.ignoreInvalidStyle || !1,
    passKeys: t.passKeys !== !1,
    passNode: t.passNode || !1,
    schema: t.space === "svg" ? ct : gr,
    stylePropertyNameCase: t.stylePropertyNameCase || "dom",
    tableCellAlignToStyle: t.tableCellAlignToStyle !== !1
  }, l = xr(i, e, void 0);
  return l && typeof l != "string" ? l : i.create(e, i.Fragment, { children: l || void 0 }, void 0);
}
function xr(e, t, n) {
  if (t.type === "element") return tl(e, t, n);
  if (t.type === "mdxFlowExpression" || t.type === "mdxTextExpression") return nl(e, t);
  if (t.type === "mdxJsxFlowElement" || t.type === "mdxJsxTextElement") return il(e, t, n);
  if (t.type === "mdxjsEsm") return rl(e, t);
  if (t.type === "root") return ll(e, t, n);
  if (t.type === "text") return ol(e, t);
}
function tl(e, t, n) {
  const r = e.schema;
  let i = r;
  t.tagName.toLowerCase() === "svg" && r.space === "html" && (i = ct, e.schema = i), e.ancestors.push(t);
  const l = br(e, t.tagName, !1), o = sl(e, t);
  let a = Wt(e, t);
  return Ji.has(t.tagName) && (a = a.filter(function(u) {
    return typeof u == "string" ? !Mi(u) : !0;
  })), kr(e, o, l, t), Vt(o, a), e.ancestors.pop(), e.schema = r, e.create(t, l, o, n);
}
function nl(e, t) {
  if (t.data && t.data.estree && e.evaluater) {
    const n = t.data.estree.body[0];
    return n.type, e.evaluater.evaluateExpression(n.expression);
  }
  Ye(e, t.position);
}
function rl(e, t) {
  if (t.data && t.data.estree && e.evaluater) return e.evaluater.evaluateProgram(t.data.estree);
  Ye(e, t.position);
}
function il(e, t, n) {
  const r = e.schema;
  let i = r;
  t.name === "svg" && r.space === "html" && (i = ct, e.schema = i), e.ancestors.push(t);
  const l = t.name === null ? e.Fragment : br(e, t.name, !0), o = cl(e, t), a = Wt(e, t);
  return kr(e, o, l, t), Vt(o, a), e.ancestors.pop(), e.schema = r, e.create(t, l, o, n);
}
function ll(e, t, n) {
  const r = {};
  return Vt(r, Wt(e, t)), e.create(t, e.Fragment, r, n);
}
function ol(e, t) {
  return t.value;
}
function kr(e, t, n, r) {
  typeof n != "string" && n !== e.Fragment && e.passNode && (t.node = r);
}
function Vt(e, t) {
  if (t.length > 0) {
    const n = t.length > 1 ? t : t[0];
    n && (e.children = n);
  }
}
function al(e, t, n) {
  return r;
  function r(i, l, o, a) {
    const u = Array.isArray(o.children) ? n : t;
    return a ? u(l, o, a) : u(l, o);
  }
}
function ul(e, t) {
  return n;
  function n(r, i, l, o) {
    const a = Array.isArray(l.children), u = qt(r);
    return t(i, l, o, a, {
      columnNumber: u ? u.column - 1 : void 0,
      fileName: e,
      lineNumber: u ? u.line : void 0
    }, void 0);
  }
}
function sl(e, t) {
  const n = {};
  let r, i;
  for (i in t.properties) if (i !== "children" && Ut.call(t.properties, i)) {
    const l = fl(e, i, t.properties[i]);
    if (l) {
      const [o, a] = l;
      e.tableCellAlignToStyle && o === "align" && typeof a == "string" && Zi.has(t.tagName) ? r = a : n[o] = a;
    }
  }
  if (r) {
    const l = n.style || (n.style = {});
    l[e.stylePropertyNameCase === "css" ? "text-align" : "textAlign"] = r;
  }
  return n;
}
function cl(e, t) {
  const n = {};
  for (const r of t.attributes) if (r.type === "mdxJsxExpressionAttribute") if (r.data && r.data.estree && e.evaluater) {
    const i = r.data.estree.body[0];
    i.type;
    const l = i.expression;
    l.type;
    const o = l.properties[0];
    o.type, Object.assign(n, e.evaluater.evaluateExpression(o.argument));
  } else Ye(e, t.position);
  else {
    const i = r.name;
    let l;
    if (r.value && typeof r.value == "object") if (r.value.data && r.value.data.estree && e.evaluater) {
      const o = r.value.data.estree.body[0];
      o.type, l = e.evaluater.evaluateExpression(o.expression);
    } else Ye(e, t.position);
    else l = r.value === null ? !0 : r.value;
    n[i] = l;
  }
  return n;
}
function Wt(e, t) {
  const n = [];
  let r = -1;
  const i = e.passKeys ? /* @__PURE__ */ new Map() : Qi;
  for (; ++r < t.children.length; ) {
    const l = t.children[r];
    let o;
    if (e.passKeys) {
      const u = l.type === "element" ? l.tagName : l.type === "mdxJsxFlowElement" || l.type === "mdxJsxTextElement" ? l.name : void 0;
      if (u) {
        const s = i.get(u) || 0;
        o = u + "-" + s, i.set(u, s + 1);
      }
    }
    const a = xr(e, l, o);
    a !== void 0 && n.push(a);
  }
  return n;
}
function fl(e, t, n) {
  const r = mr(e.schema, t);
  if (!(n == null || typeof n == "number" && Number.isNaN(n))) {
    if (Array.isArray(n) && (n = r.commaSeparated ? Fi(n) : qi(n)), r.property === "style") {
      let i = typeof n == "object" ? n : hl(e, String(n));
      return e.stylePropertyNameCase === "css" && (i = pl(i)), ["style", i];
    }
    return [e.elementAttributeNameCase === "react" && r.space ? Ri[r.property] || r.property : r.attribute, n];
  }
}
function hl(e, t) {
  try {
    return (0, Xi.default)(t, { reactCompat: !0 });
  } catch (n) {
    if (e.ignoreInvalidStyle) return {};
    const r = n, i = new te("Cannot parse `style` attribute", {
      ancestors: e.ancestors,
      cause: r,
      ruleId: "style",
      source: "hast-util-to-jsx-runtime"
    });
    throw i.file = e.filePath || void 0, i.url = "https://github.com/syntax-tree/hast-util-to-jsx-runtime#cannot-parse-style-attribute", i;
  }
}
function br(e, t, n) {
  let r;
  if (!n) r = {
    type: "Literal",
    value: t
  };
  else if (t.includes(".")) {
    const i = t.split(".");
    let l = -1, o;
    for (; ++l < i.length; ) {
      const a = fn(i[l]) ? {
        type: "Identifier",
        name: i[l]
      } : {
        type: "Literal",
        value: i[l]
      };
      o = o ? {
        type: "MemberExpression",
        object: o,
        property: a,
        computed: !!(l && a.type === "Literal"),
        optional: !1
      } : a;
    }
    r = o;
  } else r = fn(t) && !/^[a-z]/.test(t) ? {
    type: "Identifier",
    name: t
  } : {
    type: "Literal",
    value: t
  };
  if (r.type === "Literal") {
    const i = r.value;
    return Ut.call(e.components, i) ? e.components[i] : i;
  }
  if (e.evaluater) return e.evaluater.evaluateExpression(r);
  Ye(e);
}
function Ye(e, t) {
  const n = new te("Cannot handle MDX estrees without `createEvaluater`", {
    ancestors: e.ancestors,
    place: t,
    ruleId: "mdx-estree",
    source: "hast-util-to-jsx-runtime"
  });
  throw n.file = e.filePath || void 0, n.url = "https://github.com/syntax-tree/hast-util-to-jsx-runtime#cannot-handle-mdx-estrees-without-createevaluater", n;
}
function pl(e) {
  const t = {};
  let n;
  for (n in e) Ut.call(e, n) && (t[ml(n)] = e[n]);
  return t;
}
function ml(e) {
  let t = e.replace(Ki, gl);
  return t.slice(0, 3) === "ms-" && (t = "-" + t), t;
}
function gl(e) {
  return "-" + e.toLowerCase();
}
var gt = {
  action: ["form"],
  cite: [
    "blockquote",
    "del",
    "ins",
    "q"
  ],
  data: ["object"],
  formAction: ["button", "input"],
  href: [
    "a",
    "area",
    "base",
    "link"
  ],
  icon: ["menuitem"],
  itemId: null,
  manifest: ["html"],
  ping: ["a", "area"],
  poster: ["video"],
  src: [
    "audio",
    "embed",
    "iframe",
    "img",
    "input",
    "script",
    "source",
    "track",
    "video"
  ]
}, dl = {};
function Gt(e, t) {
  const n = t || dl;
  return wr(e, typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, typeof n.includeHtml == "boolean" ? n.includeHtml : !0);
}
function wr(e, t, n) {
  if (yl(e)) {
    if ("value" in e) return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt) return e.alt;
    if ("children" in e) return xn(e.children, t, n);
  }
  return Array.isArray(e) ? xn(e, t, n) : "";
}
function xn(e, t, n) {
  const r = [];
  let i = -1;
  for (; ++i < e.length; ) r[i] = wr(e[i], t, n);
  return r.join("");
}
function yl(e) {
  return !!(e && typeof e == "object");
}
var kn = document.createElement("i");
function Yt(e) {
  const t = "&" + e + ";";
  kn.innerHTML = t;
  const n = kn.textContent;
  return n.charCodeAt(n.length - 1) === 59 && e !== "semi" || n === t ? !1 : n;
}
function ue(e, t, n, r) {
  const i = e.length;
  let l = 0, o;
  if (t < 0 ? t = -t > i ? 0 : i + t : t = t > i ? i : t, n = n > 0 ? n : 0, r.length < 1e4)
    o = Array.from(r), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); l < r.length; )
      o = r.slice(l, l + 1e4), o.unshift(t, 0), e.splice(...o), l += 1e4, t += 1e4;
}
function se(e, t) {
  return e.length > 0 ? (ue(e, e.length, 0, t), e) : t;
}
var bn = {}.hasOwnProperty;
function vr(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; ) xl(t, e[n]);
  return t;
}
function xl(e, t) {
  let n;
  for (n in t) {
    const r = (bn.call(e, n) ? e[n] : void 0) || (e[n] = {}), i = t[n];
    let l;
    if (i) for (l in i) {
      bn.call(r, l) || (r[l] = []);
      const o = i[l];
      kl(r[l], Array.isArray(o) ? o : o ? [o] : []);
    }
  }
}
function kl(e, t) {
  let n = -1;
  const r = [];
  for (; ++n < t.length; ) (t[n].add === "after" ? e : r).push(t[n]);
  ue(e, 0, 0, r);
}
function Sr(e, t) {
  const n = Number.parseInt(e, t);
  return n < 9 || n === 11 || n > 13 && n < 32 || n > 126 && n < 160 || n > 55295 && n < 57344 || n > 64975 && n < 65008 || (n & 65535) === 65535 || (n & 65535) === 65534 || n > 1114111 ? "�" : String.fromCodePoint(n);
}
function he(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
var ne = Ce(/[A-Za-z]/), ee = Ce(/[\dA-Za-z]/), bl = Ce(/[#-'*+\--9=?A-Z^-~]/);
function ot(e) {
  return e !== null && (e < 32 || e === 127);
}
var Dt = Ce(/\d/), wl = Ce(/[\dA-Fa-f]/), vl = Ce(/[!-/:-@[-`{-~]/);
function A(e) {
  return e !== null && e < -2;
}
function U(e) {
  return e !== null && (e < 0 || e === 32);
}
function j(e) {
  return e === -2 || e === -1 || e === 32;
}
var ft = Ce(new RegExp("\\p{P}|\\p{S}", "u")), Ae = Ce(/\s/);
function Ce(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Be(e) {
  const t = [];
  let n = -1, r = 0, i = 0;
  for (; ++n < e.length; ) {
    const l = e.charCodeAt(n);
    let o = "";
    if (l === 37 && ee(e.charCodeAt(n + 1)) && ee(e.charCodeAt(n + 2))) i = 2;
    else if (l < 128)
      /[!#$&-;=?-Z_a-z~]/.test(String.fromCharCode(l)) || (o = String.fromCharCode(l));
    else if (l > 55295 && l < 57344) {
      const a = e.charCodeAt(n + 1);
      l < 56320 && a > 56319 && a < 57344 ? (o = String.fromCharCode(l, a), i = 1) : o = "�";
    } else o = String.fromCharCode(l);
    o && (t.push(e.slice(r, n), encodeURIComponent(o)), r = n + i + 1, o = ""), i && (n += i, i = 0);
  }
  return t.join("") + e.slice(r);
}
function B(e, t, n, r) {
  const i = r ? r - 1 : Number.POSITIVE_INFINITY;
  let l = 0;
  return o;
  function o(u) {
    return j(u) ? (e.enter(n), a(u)) : t(u);
  }
  function a(u) {
    return j(u) && l++ < i ? (e.consume(u), a) : (e.exit(n), t(u));
  }
}
var Sl = { tokenize: Cl };
function Cl(e) {
  const t = e.attempt(this.parser.constructs.contentInitial, r, i);
  let n;
  return t;
  function r(a) {
    if (a === null) {
      e.consume(a);
      return;
    }
    return e.enter("lineEnding"), e.consume(a), e.exit("lineEnding"), B(e, t, "linePrefix");
  }
  function i(a) {
    return e.enter("paragraph"), l(a);
  }
  function l(a) {
    const u = e.enter("chunkText", {
      contentType: "text",
      previous: n
    });
    return n && (n.next = u), n = u, o(a);
  }
  function o(a) {
    if (a === null) {
      e.exit("chunkText"), e.exit("paragraph"), e.consume(a);
      return;
    }
    return A(a) ? (e.consume(a), e.exit("chunkText"), l) : (e.consume(a), o);
  }
}
var El = { tokenize: Il }, wn = { tokenize: Al };
function Il(e) {
  const t = this, n = [];
  let r = 0, i, l, o;
  return a;
  function a(E) {
    if (r < n.length) {
      const P = n[r];
      return t.containerState = P[1], e.attempt(P[0].continuation, u, s)(E);
    }
    return s(E);
  }
  function u(E) {
    if (r++, t.containerState._closeFlow) {
      t.containerState._closeFlow = void 0, i && x();
      const P = t.events.length;
      let L = P, w;
      for (; L--; ) if (t.events[L][0] === "exit" && t.events[L][1].type === "chunkFlow") {
        w = t.events[L][1].end;
        break;
      }
      y(r);
      let R = P;
      for (; R < t.events.length; )
        t.events[R][1].end = { ...w }, R++;
      return ue(t.events, L + 1, 0, t.events.slice(P)), t.events.length = R, s(E);
    }
    return a(E);
  }
  function s(E) {
    if (r === n.length) {
      if (!i) return p(E);
      if (i.currentConstruct && i.currentConstruct.concrete) return d(E);
      t.interrupt = !!(i.currentConstruct && !i._gfmTableDynamicInterruptHack);
    }
    return t.containerState = {}, e.check(wn, f, c)(E);
  }
  function f(E) {
    return i && x(), y(r), p(E);
  }
  function c(E) {
    return t.parser.lazy[t.now().line] = r !== n.length, o = t.now().offset, d(E);
  }
  function p(E) {
    return t.containerState = {}, e.attempt(wn, h, d)(E);
  }
  function h(E) {
    return r++, n.push([t.currentConstruct, t.containerState]), p(E);
  }
  function d(E) {
    if (E === null) {
      i && x(), y(0), e.consume(E);
      return;
    }
    return i = i || t.parser.flow(t.now()), e.enter("chunkFlow", {
      _tokenizer: i,
      contentType: "flow",
      previous: l
    }), v(E);
  }
  function v(E) {
    if (E === null) {
      C(e.exit("chunkFlow"), !0), y(0), e.consume(E);
      return;
    }
    return A(E) ? (e.consume(E), C(e.exit("chunkFlow")), r = 0, t.interrupt = void 0, a) : (e.consume(E), v);
  }
  function C(E, P) {
    const L = t.sliceStream(E);
    if (P && L.push(null), E.previous = l, l && (l.next = E), l = E, i.defineSkip(E.start), i.write(L), t.parser.lazy[E.start.line]) {
      let w = i.events.length;
      for (; w--; ) if (i.events[w][1].start.offset < o && (!i.events[w][1].end || i.events[w][1].end.offset > o)) return;
      const R = t.events.length;
      let H = R, D, k;
      for (; H--; ) if (t.events[H][0] === "exit" && t.events[H][1].type === "chunkFlow") {
        if (D) {
          k = t.events[H][1].end;
          break;
        }
        D = !0;
      }
      for (y(r), w = R; w < t.events.length; )
        t.events[w][1].end = { ...k }, w++;
      ue(t.events, H + 1, 0, t.events.slice(R)), t.events.length = w;
    }
  }
  function y(E) {
    let P = n.length;
    for (; P-- > E; ) {
      const L = n[P];
      t.containerState = L[1], L[0].exit.call(t, e);
    }
    n.length = E;
  }
  function x() {
    i.write([null]), l = void 0, i = void 0, t.containerState._closeFlow = void 0;
  }
}
function Al(e, t, n) {
  return B(e, e.attempt(this.parser.constructs.document, t, n), "linePrefix", this.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
}
function Oe(e) {
  if (e === null || U(e) || Ae(e)) return 1;
  if (ft(e)) return 2;
}
function ht(e, t, n) {
  const r = [];
  let i = -1;
  for (; ++i < e.length; ) {
    const l = e[i].resolveAll;
    l && !r.includes(l) && (t = l(t, n), r.push(l));
  }
  return t;
}
var Mt = {
  name: "attention",
  resolveAll: Tl,
  tokenize: Fl
};
function Tl(e, t) {
  let n = -1, r, i, l, o, a, u, s, f;
  for (; ++n < e.length; ) if (e[n][0] === "enter" && e[n][1].type === "attentionSequence" && e[n][1]._close) {
    for (r = n; r--; ) if (e[r][0] === "exit" && e[r][1].type === "attentionSequence" && e[r][1]._open && t.sliceSerialize(e[r][1]).charCodeAt(0) === t.sliceSerialize(e[n][1]).charCodeAt(0)) {
      if ((e[r][1]._close || e[n][1]._open) && (e[n][1].end.offset - e[n][1].start.offset) % 3 && !((e[r][1].end.offset - e[r][1].start.offset + e[n][1].end.offset - e[n][1].start.offset) % 3)) continue;
      u = e[r][1].end.offset - e[r][1].start.offset > 1 && e[n][1].end.offset - e[n][1].start.offset > 1 ? 2 : 1;
      const c = { ...e[r][1].end }, p = { ...e[n][1].start };
      vn(c, -u), vn(p, u), o = {
        type: u > 1 ? "strongSequence" : "emphasisSequence",
        start: c,
        end: { ...e[r][1].end }
      }, a = {
        type: u > 1 ? "strongSequence" : "emphasisSequence",
        start: { ...e[n][1].start },
        end: p
      }, l = {
        type: u > 1 ? "strongText" : "emphasisText",
        start: { ...e[r][1].end },
        end: { ...e[n][1].start }
      }, i = {
        type: u > 1 ? "strong" : "emphasis",
        start: { ...o.start },
        end: { ...a.end }
      }, e[r][1].end = { ...o.start }, e[n][1].start = { ...a.end }, s = [], e[r][1].end.offset - e[r][1].start.offset && (s = se(s, [[
        "enter",
        e[r][1],
        t
      ], [
        "exit",
        e[r][1],
        t
      ]])), s = se(s, [
        [
          "enter",
          i,
          t
        ],
        [
          "enter",
          o,
          t
        ],
        [
          "exit",
          o,
          t
        ],
        [
          "enter",
          l,
          t
        ]
      ]), s = se(s, ht(t.parser.constructs.insideSpan.null, e.slice(r + 1, n), t)), s = se(s, [
        [
          "exit",
          l,
          t
        ],
        [
          "enter",
          a,
          t
        ],
        [
          "exit",
          a,
          t
        ],
        [
          "exit",
          i,
          t
        ]
      ]), e[n][1].end.offset - e[n][1].start.offset ? (f = 2, s = se(s, [[
        "enter",
        e[n][1],
        t
      ], [
        "exit",
        e[n][1],
        t
      ]])) : f = 0, ue(e, r - 1, n - r + 3, s), n = r + s.length - f - 2;
      break;
    }
  }
  for (n = -1; ++n < e.length; ) e[n][1].type === "attentionSequence" && (e[n][1].type = "data");
  return e;
}
function Fl(e, t) {
  const n = this.parser.constructs.attentionMarkers.null, r = this.previous, i = Oe(r);
  let l;
  return o;
  function o(u) {
    return l = u, e.enter("attentionSequence"), a(u);
  }
  function a(u) {
    if (u === l)
      return e.consume(u), a;
    const s = e.exit("attentionSequence"), f = Oe(u), c = !f || f === 2 && i || n.includes(u), p = !i || i === 2 && f || n.includes(r);
    return s._open = !!(l === 42 ? c : c && (i || !p)), s._close = !!(l === 42 ? p : p && (f || !c)), t(u);
  }
}
function vn(e, t) {
  e.column += t, e.offset += t, e._bufferIndex += t;
}
var Pl = {
  name: "autolink",
  tokenize: zl
};
function zl(e, t, n) {
  let r = 0;
  return i;
  function i(h) {
    return e.enter("autolink"), e.enter("autolinkMarker"), e.consume(h), e.exit("autolinkMarker"), e.enter("autolinkProtocol"), l;
  }
  function l(h) {
    return ne(h) ? (e.consume(h), o) : h === 64 ? n(h) : s(h);
  }
  function o(h) {
    return h === 43 || h === 45 || h === 46 || ee(h) ? (r = 1, a(h)) : s(h);
  }
  function a(h) {
    return h === 58 ? (e.consume(h), r = 0, u) : (h === 43 || h === 45 || h === 46 || ee(h)) && r++ < 32 ? (e.consume(h), a) : (r = 0, s(h));
  }
  function u(h) {
    return h === 62 ? (e.exit("autolinkProtocol"), e.enter("autolinkMarker"), e.consume(h), e.exit("autolinkMarker"), e.exit("autolink"), t) : h === null || h === 32 || h === 60 || ot(h) ? n(h) : (e.consume(h), u);
  }
  function s(h) {
    return h === 64 ? (e.consume(h), f) : bl(h) ? (e.consume(h), s) : n(h);
  }
  function f(h) {
    return ee(h) ? c(h) : n(h);
  }
  function c(h) {
    return h === 46 ? (e.consume(h), r = 0, f) : h === 62 ? (e.exit("autolinkProtocol").type = "autolinkEmail", e.enter("autolinkMarker"), e.consume(h), e.exit("autolinkMarker"), e.exit("autolink"), t) : p(h);
  }
  function p(h) {
    if ((h === 45 || ee(h)) && r++ < 63) {
      const d = h === 45 ? p : c;
      return e.consume(h), d;
    }
    return n(h);
  }
}
var Je = {
  partial: !0,
  tokenize: Ll
};
function Ll(e, t, n) {
  return r;
  function r(l) {
    return j(l) ? B(e, i, "linePrefix")(l) : i(l);
  }
  function i(l) {
    return l === null || A(l) ? t(l) : n(l);
  }
}
var Cr = {
  continuation: { tokenize: Ml },
  exit: Nl,
  name: "blockQuote",
  tokenize: Dl
};
function Dl(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    if (o === 62) {
      const a = r.containerState;
      return a.open || (e.enter("blockQuote", { _container: !0 }), a.open = !0), e.enter("blockQuotePrefix"), e.enter("blockQuoteMarker"), e.consume(o), e.exit("blockQuoteMarker"), l;
    }
    return n(o);
  }
  function l(o) {
    return j(o) ? (e.enter("blockQuotePrefixWhitespace"), e.consume(o), e.exit("blockQuotePrefixWhitespace"), e.exit("blockQuotePrefix"), t) : (e.exit("blockQuotePrefix"), t(o));
  }
}
function Ml(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return j(o) ? B(e, l, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(o) : l(o);
  }
  function l(o) {
    return e.attempt(Cr, t, n)(o);
  }
}
function Nl(e) {
  e.exit("blockQuote");
}
var Er = {
  name: "characterEscape",
  tokenize: _l
};
function _l(e, t, n) {
  return r;
  function r(l) {
    return e.enter("characterEscape"), e.enter("escapeMarker"), e.consume(l), e.exit("escapeMarker"), i;
  }
  function i(l) {
    return vl(l) ? (e.enter("characterEscapeValue"), e.consume(l), e.exit("characterEscapeValue"), e.exit("characterEscape"), t) : n(l);
  }
}
var Ir = {
  name: "characterReference",
  tokenize: Ol
};
function Ol(e, t, n) {
  const r = this;
  let i = 0, l, o;
  return a;
  function a(c) {
    return e.enter("characterReference"), e.enter("characterReferenceMarker"), e.consume(c), e.exit("characterReferenceMarker"), u;
  }
  function u(c) {
    return c === 35 ? (e.enter("characterReferenceMarkerNumeric"), e.consume(c), e.exit("characterReferenceMarkerNumeric"), s) : (e.enter("characterReferenceValue"), l = 31, o = ee, f(c));
  }
  function s(c) {
    return c === 88 || c === 120 ? (e.enter("characterReferenceMarkerHexadecimal"), e.consume(c), e.exit("characterReferenceMarkerHexadecimal"), e.enter("characterReferenceValue"), l = 6, o = wl, f) : (e.enter("characterReferenceValue"), l = 7, o = Dt, f(c));
  }
  function f(c) {
    if (c === 59 && i) {
      const p = e.exit("characterReferenceValue");
      return o === ee && !Yt(r.sliceSerialize(p)) ? n(c) : (e.enter("characterReferenceMarker"), e.consume(c), e.exit("characterReferenceMarker"), e.exit("characterReference"), t);
    }
    return o(c) && i++ < l ? (e.consume(c), f) : n(c);
  }
}
var Sn = {
  partial: !0,
  tokenize: Bl
}, Cn = {
  concrete: !0,
  name: "codeFenced",
  tokenize: Rl
};
function Rl(e, t, n) {
  const r = this, i = {
    partial: !0,
    tokenize: L
  };
  let l = 0, o = 0, a;
  return u;
  function u(w) {
    return s(w);
  }
  function s(w) {
    const R = r.events[r.events.length - 1];
    return l = R && R[1].type === "linePrefix" ? R[2].sliceSerialize(R[1], !0).length : 0, a = w, e.enter("codeFenced"), e.enter("codeFencedFence"), e.enter("codeFencedFenceSequence"), f(w);
  }
  function f(w) {
    return w === a ? (o++, e.consume(w), f) : o < 3 ? n(w) : (e.exit("codeFencedFenceSequence"), j(w) ? B(e, c, "whitespace")(w) : c(w));
  }
  function c(w) {
    return w === null || A(w) ? (e.exit("codeFencedFence"), r.interrupt ? t(w) : e.check(Sn, v, P)(w)) : (e.enter("codeFencedFenceInfo"), e.enter("chunkString", { contentType: "string" }), p(w));
  }
  function p(w) {
    return w === null || A(w) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), c(w)) : j(w) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), B(e, h, "whitespace")(w)) : w === 96 && w === a ? n(w) : (e.consume(w), p);
  }
  function h(w) {
    return w === null || A(w) ? c(w) : (e.enter("codeFencedFenceMeta"), e.enter("chunkString", { contentType: "string" }), d(w));
  }
  function d(w) {
    return w === null || A(w) ? (e.exit("chunkString"), e.exit("codeFencedFenceMeta"), c(w)) : w === 96 && w === a ? n(w) : (e.consume(w), d);
  }
  function v(w) {
    return e.attempt(i, P, C)(w);
  }
  function C(w) {
    return e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), y;
  }
  function y(w) {
    return l > 0 && j(w) ? B(e, x, "linePrefix", l + 1)(w) : x(w);
  }
  function x(w) {
    return w === null || A(w) ? e.check(Sn, v, P)(w) : (e.enter("codeFlowValue"), E(w));
  }
  function E(w) {
    return w === null || A(w) ? (e.exit("codeFlowValue"), x(w)) : (e.consume(w), E);
  }
  function P(w) {
    return e.exit("codeFenced"), t(w);
  }
  function L(w, R, H) {
    let D = 0;
    return k;
    function k($) {
      return w.enter("lineEnding"), w.consume($), w.exit("lineEnding"), T;
    }
    function T($) {
      return w.enter("codeFencedFence"), j($) ? B(w, F, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)($) : F($);
    }
    function F($) {
      return $ === a ? (w.enter("codeFencedFenceSequence"), q($)) : H($);
    }
    function q($) {
      return $ === a ? (D++, w.consume($), q) : D >= o ? (w.exit("codeFencedFenceSequence"), j($) ? B(w, W, "whitespace")($) : W($)) : H($);
    }
    function W($) {
      return $ === null || A($) ? (w.exit("codeFencedFence"), R($)) : H($);
    }
  }
}
function Bl(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return o === null ? n(o) : (e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), l);
  }
  function l(o) {
    return r.parser.lazy[r.now().line] ? n(o) : t(o);
  }
}
var dt = {
  name: "codeIndented",
  tokenize: $l
}, jl = {
  partial: !0,
  tokenize: Hl
};
function $l(e, t, n) {
  const r = this;
  return i;
  function i(s) {
    return e.enter("codeIndented"), B(e, l, "linePrefix", 5)(s);
  }
  function l(s) {
    const f = r.events[r.events.length - 1];
    return f && f[1].type === "linePrefix" && f[2].sliceSerialize(f[1], !0).length >= 4 ? o(s) : n(s);
  }
  function o(s) {
    return s === null ? u(s) : A(s) ? e.attempt(jl, o, u)(s) : (e.enter("codeFlowValue"), a(s));
  }
  function a(s) {
    return s === null || A(s) ? (e.exit("codeFlowValue"), o(s)) : (e.consume(s), a);
  }
  function u(s) {
    return e.exit("codeIndented"), t(s);
  }
}
function Hl(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return r.parser.lazy[r.now().line] ? n(o) : A(o) ? (e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), i) : B(e, l, "linePrefix", 5)(o);
  }
  function l(o) {
    const a = r.events[r.events.length - 1];
    return a && a[1].type === "linePrefix" && a[2].sliceSerialize(a[1], !0).length >= 4 ? t(o) : A(o) ? i(o) : n(o);
  }
}
var ql = {
  name: "codeText",
  previous: Vl,
  resolve: Ul,
  tokenize: Wl
};
function Ul(e) {
  let t = e.length - 4, n = 3, r, i;
  if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
    for (r = n; ++r < t; ) if (e[r][1].type === "codeTextData") {
      e[n][1].type = "codeTextPadding", e[t][1].type = "codeTextPadding", n += 2, t -= 2;
      break;
    }
  }
  for (r = n - 1, t++; ++r <= t; ) i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "codeTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
  return e;
}
function Vl(e) {
  return e !== 96 || this.events[this.events.length - 1][1].type === "characterEscape";
}
function Wl(e, t, n) {
  let r = 0, i, l;
  return o;
  function o(c) {
    return e.enter("codeText"), e.enter("codeTextSequence"), a(c);
  }
  function a(c) {
    return c === 96 ? (e.consume(c), r++, a) : (e.exit("codeTextSequence"), u(c));
  }
  function u(c) {
    return c === null ? n(c) : c === 32 ? (e.enter("space"), e.consume(c), e.exit("space"), u) : c === 96 ? (l = e.enter("codeTextSequence"), i = 0, f(c)) : A(c) ? (e.enter("lineEnding"), e.consume(c), e.exit("lineEnding"), u) : (e.enter("codeTextData"), s(c));
  }
  function s(c) {
    return c === null || c === 32 || c === 96 || A(c) ? (e.exit("codeTextData"), u(c)) : (e.consume(c), s);
  }
  function f(c) {
    return c === 96 ? (e.consume(c), i++, f) : i === r ? (e.exit("codeTextSequence"), e.exit("codeText"), t(c)) : (l.type = "codeTextData", s(c));
  }
}
var Gl = class {
  constructor(e) {
    this.left = e ? [...e] : [], this.right = [];
  }
  get(e) {
    if (e < 0 || e >= this.left.length + this.right.length) throw new RangeError("Cannot access index `" + e + "` in a splice buffer of size `" + (this.left.length + this.right.length) + "`");
    return e < this.left.length ? this.left[e] : this.right[this.right.length - e + this.left.length - 1];
  }
  get length() {
    return this.left.length + this.right.length;
  }
  shift() {
    return this.setCursor(0), this.right.pop();
  }
  slice(e, t) {
    const n = t ?? Number.POSITIVE_INFINITY;
    return n < this.left.length ? this.left.slice(e, n) : e > this.left.length ? this.right.slice(this.right.length - n + this.left.length, this.right.length - e + this.left.length).reverse() : this.left.slice(e).concat(this.right.slice(this.right.length - n + this.left.length).reverse());
  }
  splice(e, t, n) {
    const r = t || 0;
    this.setCursor(Math.trunc(e));
    const i = this.right.splice(this.right.length - r, Number.POSITIVE_INFINITY);
    return n && qe(this.left, n), i.reverse();
  }
  pop() {
    return this.setCursor(Number.POSITIVE_INFINITY), this.left.pop();
  }
  push(e) {
    this.setCursor(Number.POSITIVE_INFINITY), this.left.push(e);
  }
  pushMany(e) {
    this.setCursor(Number.POSITIVE_INFINITY), qe(this.left, e);
  }
  unshift(e) {
    this.setCursor(0), this.right.push(e);
  }
  unshiftMany(e) {
    this.setCursor(0), qe(this.right, e.reverse());
  }
  setCursor(e) {
    if (!(e === this.left.length || e > this.left.length && this.right.length === 0 || e < 0 && this.left.length === 0))
      if (e < this.left.length) {
        const t = this.left.splice(e, Number.POSITIVE_INFINITY);
        qe(this.right, t.reverse());
      } else {
        const t = this.right.splice(this.left.length + this.right.length - e, Number.POSITIVE_INFINITY);
        qe(this.left, t.reverse());
      }
  }
};
function qe(e, t) {
  let n = 0;
  if (t.length < 1e4) e.push(...t);
  else for (; n < t.length; )
    e.push(...t.slice(n, n + 1e4)), n += 1e4;
}
function Ar(e) {
  const t = {};
  let n = -1, r, i, l, o, a, u, s;
  const f = new Gl(e);
  for (; ++n < f.length; ) {
    for (; n in t; ) n = t[n];
    if (r = f.get(n), n && r[1].type === "chunkFlow" && f.get(n - 1)[1].type === "listItemPrefix" && (u = r[1]._tokenizer.events, l = 0, l < u.length && u[l][1].type === "lineEndingBlank" && (l += 2), l < u.length && u[l][1].type === "content"))
      for (; ++l < u.length && u[l][1].type !== "content"; )
        u[l][1].type === "chunkText" && (u[l][1]._isInFirstContentOfListItem = !0, l++);
    if (r[0] === "enter")
      r[1].contentType && (Object.assign(t, Yl(f, n)), n = t[n], s = !0);
    else if (r[1]._container) {
      for (l = n, i = void 0; l--; )
        if (o = f.get(l), o[1].type === "lineEnding" || o[1].type === "lineEndingBlank")
          o[0] === "enter" && (i && (f.get(i)[1].type = "lineEndingBlank"), o[1].type = "lineEnding", i = l);
        else if (!(o[1].type === "linePrefix" || o[1].type === "listItemIndent"))
          break;
      i && (r[1].end = { ...f.get(i)[1].start }, a = f.slice(i, n), a.unshift(r), f.splice(i, n - i + 1, a));
    }
  }
  return ue(e, 0, Number.POSITIVE_INFINITY, f.slice(0)), !s;
}
function Yl(e, t) {
  const n = e.get(t)[1], r = e.get(t)[2];
  let i = t - 1;
  const l = [];
  let o = n._tokenizer;
  o || (o = r.parser[n.contentType](n.start), n._contentTypeTextTrailing && (o._contentTypeTextTrailing = !0));
  const a = o.events, u = [], s = {};
  let f, c, p = -1, h = n, d = 0, v = 0;
  const C = [v];
  for (; h; ) {
    for (; e.get(++i)[1] !== h; ) ;
    l.push(i), h._tokenizer || (f = r.sliceStream(h), h.next || f.push(null), c && o.defineSkip(h.start), h._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = !0), o.write(f), h._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = void 0)), c = h, h = h.next;
  }
  for (h = n; ++p < a.length; ) a[p][0] === "exit" && a[p - 1][0] === "enter" && a[p][1].type === a[p - 1][1].type && a[p][1].start.line !== a[p][1].end.line && (v = p + 1, C.push(v), h._tokenizer = void 0, h.previous = void 0, h = h.next);
  for (o.events = [], h ? (h._tokenizer = void 0, h.previous = void 0) : C.pop(), p = C.length; p--; ) {
    const y = a.slice(C[p], C[p + 1]), x = l.pop();
    u.push([x, x + y.length - 1]), e.splice(x, 2, y);
  }
  for (u.reverse(), p = -1; ++p < u.length; )
    s[d + u[p][0]] = d + u[p][1], d += u[p][1] - u[p][0] - 1;
  return s;
}
var Xl = {
  resolve: Kl,
  tokenize: Jl
}, Ql = {
  partial: !0,
  tokenize: Zl
};
function Kl(e) {
  return Ar(e), e;
}
function Jl(e, t) {
  let n;
  return r;
  function r(a) {
    return e.enter("content"), n = e.enter("chunkContent", { contentType: "content" }), i(a);
  }
  function i(a) {
    return a === null ? l(a) : A(a) ? e.check(Ql, o, l)(a) : (e.consume(a), i);
  }
  function l(a) {
    return e.exit("chunkContent"), e.exit("content"), t(a);
  }
  function o(a) {
    return e.consume(a), e.exit("chunkContent"), n.next = e.enter("chunkContent", {
      contentType: "content",
      previous: n
    }), n = n.next, i;
  }
}
function Zl(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return e.exit("chunkContent"), e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), B(e, l, "linePrefix");
  }
  function l(o) {
    if (o === null || A(o)) return n(o);
    const a = r.events[r.events.length - 1];
    return !r.parser.constructs.disable.null.includes("codeIndented") && a && a[1].type === "linePrefix" && a[2].sliceSerialize(a[1], !0).length >= 4 ? t(o) : e.interrupt(r.parser.constructs.flow, n, t)(o);
  }
}
function Tr(e, t, n, r, i, l, o, a, u) {
  const s = u || Number.POSITIVE_INFINITY;
  let f = 0;
  return c;
  function c(y) {
    return y === 60 ? (e.enter(r), e.enter(i), e.enter(l), e.consume(y), e.exit(l), p) : y === null || y === 32 || y === 41 || ot(y) ? n(y) : (e.enter(r), e.enter(o), e.enter(a), e.enter("chunkString", { contentType: "string" }), v(y));
  }
  function p(y) {
    return y === 62 ? (e.enter(l), e.consume(y), e.exit(l), e.exit(i), e.exit(r), t) : (e.enter(a), e.enter("chunkString", { contentType: "string" }), h(y));
  }
  function h(y) {
    return y === 62 ? (e.exit("chunkString"), e.exit(a), p(y)) : y === null || y === 60 || A(y) ? n(y) : (e.consume(y), y === 92 ? d : h);
  }
  function d(y) {
    return y === 60 || y === 62 || y === 92 ? (e.consume(y), h) : h(y);
  }
  function v(y) {
    return !f && (y === null || y === 41 || U(y)) ? (e.exit("chunkString"), e.exit(a), e.exit(o), e.exit(r), t(y)) : f < s && y === 40 ? (e.consume(y), f++, v) : y === 41 ? (e.consume(y), f--, v) : y === null || y === 32 || y === 40 || ot(y) ? n(y) : (e.consume(y), y === 92 ? C : v);
  }
  function C(y) {
    return y === 40 || y === 41 || y === 92 ? (e.consume(y), v) : v(y);
  }
}
function Fr(e, t, n, r, i, l) {
  const o = this;
  let a = 0, u;
  return s;
  function s(h) {
    return e.enter(r), e.enter(i), e.consume(h), e.exit(i), e.enter(l), f;
  }
  function f(h) {
    return a > 999 || h === null || h === 91 || h === 93 && !u || h === 94 && !a && "_hiddenFootnoteSupport" in o.parser.constructs ? n(h) : h === 93 ? (e.exit(l), e.enter(i), e.consume(h), e.exit(i), e.exit(r), t) : A(h) ? (e.enter("lineEnding"), e.consume(h), e.exit("lineEnding"), f) : (e.enter("chunkString", { contentType: "string" }), c(h));
  }
  function c(h) {
    return h === null || h === 91 || h === 93 || A(h) || a++ > 999 ? (e.exit("chunkString"), f(h)) : (e.consume(h), u || (u = !j(h)), h === 92 ? p : c);
  }
  function p(h) {
    return h === 91 || h === 92 || h === 93 ? (e.consume(h), a++, c) : c(h);
  }
}
function Pr(e, t, n, r, i, l) {
  let o;
  return a;
  function a(p) {
    return p === 34 || p === 39 || p === 40 ? (e.enter(r), e.enter(i), e.consume(p), e.exit(i), o = p === 40 ? 41 : p, u) : n(p);
  }
  function u(p) {
    return p === o ? (e.enter(i), e.consume(p), e.exit(i), e.exit(r), t) : (e.enter(l), s(p));
  }
  function s(p) {
    return p === o ? (e.exit(l), u(o)) : p === null ? n(p) : A(p) ? (e.enter("lineEnding"), e.consume(p), e.exit("lineEnding"), B(e, s, "linePrefix")) : (e.enter("chunkString", { contentType: "string" }), f(p));
  }
  function f(p) {
    return p === o || p === null || A(p) ? (e.exit("chunkString"), s(p)) : (e.consume(p), p === 92 ? c : f);
  }
  function c(p) {
    return p === o || p === 92 ? (e.consume(p), f) : f(p);
  }
}
function We(e, t) {
  let n;
  return r;
  function r(i) {
    return A(i) ? (e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), n = !0, r) : j(i) ? B(e, r, n ? "linePrefix" : "lineSuffix")(i) : t(i);
  }
}
var eo = {
  name: "definition",
  tokenize: no
}, to = {
  partial: !0,
  tokenize: ro
};
function no(e, t, n) {
  const r = this;
  let i;
  return l;
  function l(h) {
    return e.enter("definition"), o(h);
  }
  function o(h) {
    return Fr.call(r, e, a, n, "definitionLabel", "definitionLabelMarker", "definitionLabelString")(h);
  }
  function a(h) {
    return i = he(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1)), h === 58 ? (e.enter("definitionMarker"), e.consume(h), e.exit("definitionMarker"), u) : n(h);
  }
  function u(h) {
    return U(h) ? We(e, s)(h) : s(h);
  }
  function s(h) {
    return Tr(e, f, n, "definitionDestination", "definitionDestinationLiteral", "definitionDestinationLiteralMarker", "definitionDestinationRaw", "definitionDestinationString")(h);
  }
  function f(h) {
    return e.attempt(to, c, c)(h);
  }
  function c(h) {
    return j(h) ? B(e, p, "whitespace")(h) : p(h);
  }
  function p(h) {
    return h === null || A(h) ? (e.exit("definition"), r.parser.defined.push(i), t(h)) : n(h);
  }
}
function ro(e, t, n) {
  return r;
  function r(a) {
    return U(a) ? We(e, i)(a) : n(a);
  }
  function i(a) {
    return Pr(e, l, n, "definitionTitle", "definitionTitleMarker", "definitionTitleString")(a);
  }
  function l(a) {
    return j(a) ? B(e, o, "whitespace")(a) : o(a);
  }
  function o(a) {
    return a === null || A(a) ? t(a) : n(a);
  }
}
var io = {
  name: "hardBreakEscape",
  tokenize: lo
};
function lo(e, t, n) {
  return r;
  function r(l) {
    return e.enter("hardBreakEscape"), e.consume(l), i;
  }
  function i(l) {
    return A(l) ? (e.exit("hardBreakEscape"), t(l)) : n(l);
  }
}
var oo = {
  name: "headingAtx",
  resolve: ao,
  tokenize: uo
};
function ao(e, t) {
  let n = e.length - 2, r = 3, i, l;
  return e[r][1].type === "whitespace" && (r += 2), n - 2 > r && e[n][1].type === "whitespace" && (n -= 2), e[n][1].type === "atxHeadingSequence" && (r === n - 1 || n - 4 > r && e[n - 2][1].type === "whitespace") && (n -= r + 1 === n ? 2 : 4), n > r && (i = {
    type: "atxHeadingText",
    start: e[r][1].start,
    end: e[n][1].end
  }, l = {
    type: "chunkText",
    start: e[r][1].start,
    end: e[n][1].end,
    contentType: "text"
  }, ue(e, r, n - r + 1, [
    [
      "enter",
      i,
      t
    ],
    [
      "enter",
      l,
      t
    ],
    [
      "exit",
      l,
      t
    ],
    [
      "exit",
      i,
      t
    ]
  ])), e;
}
function uo(e, t, n) {
  let r = 0;
  return i;
  function i(f) {
    return e.enter("atxHeading"), l(f);
  }
  function l(f) {
    return e.enter("atxHeadingSequence"), o(f);
  }
  function o(f) {
    return f === 35 && r++ < 6 ? (e.consume(f), o) : f === null || U(f) ? (e.exit("atxHeadingSequence"), a(f)) : n(f);
  }
  function a(f) {
    return f === 35 ? (e.enter("atxHeadingSequence"), u(f)) : f === null || A(f) ? (e.exit("atxHeading"), t(f)) : j(f) ? B(e, a, "whitespace")(f) : (e.enter("atxHeadingText"), s(f));
  }
  function u(f) {
    return f === 35 ? (e.consume(f), u) : (e.exit("atxHeadingSequence"), a(f));
  }
  function s(f) {
    return f === null || f === 35 || U(f) ? (e.exit("atxHeadingText"), a(f)) : (e.consume(f), s);
  }
}
var so = [
  "address",
  "article",
  "aside",
  "base",
  "basefont",
  "blockquote",
  "body",
  "caption",
  "center",
  "col",
  "colgroup",
  "dd",
  "details",
  "dialog",
  "dir",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "frame",
  "frameset",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "head",
  "header",
  "hr",
  "html",
  "iframe",
  "legend",
  "li",
  "link",
  "main",
  "menu",
  "menuitem",
  "nav",
  "noframes",
  "ol",
  "optgroup",
  "option",
  "p",
  "param",
  "search",
  "section",
  "summary",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "title",
  "tr",
  "track",
  "ul"
], En = [
  "pre",
  "script",
  "style",
  "textarea"
], co = {
  concrete: !0,
  name: "htmlFlow",
  resolveTo: po,
  tokenize: mo
}, fo = {
  partial: !0,
  tokenize: yo
}, ho = {
  partial: !0,
  tokenize: go
};
function po(e) {
  let t = e.length;
  for (; t-- && !(e[t][0] === "enter" && e[t][1].type === "htmlFlow"); ) ;
  return t > 1 && e[t - 2][1].type === "linePrefix" && (e[t][1].start = e[t - 2][1].start, e[t + 1][1].start = e[t - 2][1].start, e.splice(t - 2, 2)), e;
}
function mo(e, t, n) {
  const r = this;
  let i, l, o, a, u;
  return s;
  function s(g) {
    return f(g);
  }
  function f(g) {
    return e.enter("htmlFlow"), e.enter("htmlFlowData"), e.consume(g), c;
  }
  function c(g) {
    return g === 33 ? (e.consume(g), p) : g === 47 ? (e.consume(g), l = !0, v) : g === 63 ? (e.consume(g), i = 3, r.interrupt ? t : m) : ne(g) ? (e.consume(g), o = String.fromCharCode(g), C) : n(g);
  }
  function p(g) {
    return g === 45 ? (e.consume(g), i = 2, h) : g === 91 ? (e.consume(g), i = 5, a = 0, d) : ne(g) ? (e.consume(g), i = 4, r.interrupt ? t : m) : n(g);
  }
  function h(g) {
    return g === 45 ? (e.consume(g), r.interrupt ? t : m) : n(g);
  }
  function d(g) {
    return g === "CDATA[".charCodeAt(a++) ? (e.consume(g), a === 6 ? r.interrupt ? t : F : d) : n(g);
  }
  function v(g) {
    return ne(g) ? (e.consume(g), o = String.fromCharCode(g), C) : n(g);
  }
  function C(g) {
    if (g === null || g === 47 || g === 62 || U(g)) {
      const we = g === 47, Ee = o.toLowerCase();
      return !we && !l && En.includes(Ee) ? (i = 1, r.interrupt ? t(g) : F(g)) : so.includes(o.toLowerCase()) ? (i = 6, we ? (e.consume(g), y) : r.interrupt ? t(g) : F(g)) : (i = 7, r.interrupt && !r.parser.lazy[r.now().line] ? n(g) : l ? x(g) : E(g));
    }
    return g === 45 || ee(g) ? (e.consume(g), o += String.fromCharCode(g), C) : n(g);
  }
  function y(g) {
    return g === 62 ? (e.consume(g), r.interrupt ? t : F) : n(g);
  }
  function x(g) {
    return j(g) ? (e.consume(g), x) : k(g);
  }
  function E(g) {
    return g === 47 ? (e.consume(g), k) : g === 58 || g === 95 || ne(g) ? (e.consume(g), P) : j(g) ? (e.consume(g), E) : k(g);
  }
  function P(g) {
    return g === 45 || g === 46 || g === 58 || g === 95 || ee(g) ? (e.consume(g), P) : L(g);
  }
  function L(g) {
    return g === 61 ? (e.consume(g), w) : j(g) ? (e.consume(g), L) : E(g);
  }
  function w(g) {
    return g === null || g === 60 || g === 61 || g === 62 || g === 96 ? n(g) : g === 34 || g === 39 ? (e.consume(g), u = g, R) : j(g) ? (e.consume(g), w) : H(g);
  }
  function R(g) {
    return g === u ? (e.consume(g), u = null, D) : g === null || A(g) ? n(g) : (e.consume(g), R);
  }
  function H(g) {
    return g === null || g === 34 || g === 39 || g === 47 || g === 60 || g === 61 || g === 62 || g === 96 || U(g) ? L(g) : (e.consume(g), H);
  }
  function D(g) {
    return g === 47 || g === 62 || j(g) ? E(g) : n(g);
  }
  function k(g) {
    return g === 62 ? (e.consume(g), T) : n(g);
  }
  function T(g) {
    return g === null || A(g) ? F(g) : j(g) ? (e.consume(g), T) : n(g);
  }
  function F(g) {
    return g === 45 && i === 2 ? (e.consume(g), M) : g === 60 && i === 1 ? (e.consume(g), z) : g === 62 && i === 4 ? (e.consume(g), be) : g === 63 && i === 3 ? (e.consume(g), m) : g === 93 && i === 5 ? (e.consume(g), fe) : A(g) && (i === 6 || i === 7) ? (e.exit("htmlFlowData"), e.check(fo, ge, q)(g)) : g === null || A(g) ? (e.exit("htmlFlowData"), q(g)) : (e.consume(g), F);
  }
  function q(g) {
    return e.check(ho, W, ge)(g);
  }
  function W(g) {
    return e.enter("lineEnding"), e.consume(g), e.exit("lineEnding"), $;
  }
  function $(g) {
    return g === null || A(g) ? q(g) : (e.enter("htmlFlowData"), F(g));
  }
  function M(g) {
    return g === 45 ? (e.consume(g), m) : F(g);
  }
  function z(g) {
    return g === 47 ? (e.consume(g), o = "", X) : F(g);
  }
  function X(g) {
    if (g === 62) {
      const we = o.toLowerCase();
      return En.includes(we) ? (e.consume(g), be) : F(g);
    }
    return ne(g) && o.length < 8 ? (e.consume(g), o += String.fromCharCode(g), X) : F(g);
  }
  function fe(g) {
    return g === 93 ? (e.consume(g), m) : F(g);
  }
  function m(g) {
    return g === 62 ? (e.consume(g), be) : g === 45 && i === 2 ? (e.consume(g), m) : F(g);
  }
  function be(g) {
    return g === null || A(g) ? (e.exit("htmlFlowData"), ge(g)) : (e.consume(g), be);
  }
  function ge(g) {
    return e.exit("htmlFlow"), t(g);
  }
}
function go(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return A(o) ? (e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), l) : n(o);
  }
  function l(o) {
    return r.parser.lazy[r.now().line] ? n(o) : t(o);
  }
}
function yo(e, t, n) {
  return r;
  function r(i) {
    return e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), e.attempt(Je, t, n);
  }
}
var xo = {
  name: "htmlText",
  tokenize: ko
};
function ko(e, t, n) {
  const r = this;
  let i, l, o;
  return a;
  function a(m) {
    return e.enter("htmlText"), e.enter("htmlTextData"), e.consume(m), u;
  }
  function u(m) {
    return m === 33 ? (e.consume(m), s) : m === 47 ? (e.consume(m), L) : m === 63 ? (e.consume(m), E) : ne(m) ? (e.consume(m), H) : n(m);
  }
  function s(m) {
    return m === 45 ? (e.consume(m), f) : m === 91 ? (e.consume(m), l = 0, d) : ne(m) ? (e.consume(m), x) : n(m);
  }
  function f(m) {
    return m === 45 ? (e.consume(m), h) : n(m);
  }
  function c(m) {
    return m === null ? n(m) : m === 45 ? (e.consume(m), p) : A(m) ? (o = c, z(m)) : (e.consume(m), c);
  }
  function p(m) {
    return m === 45 ? (e.consume(m), h) : c(m);
  }
  function h(m) {
    return m === 62 ? M(m) : m === 45 ? p(m) : c(m);
  }
  function d(m) {
    return m === "CDATA[".charCodeAt(l++) ? (e.consume(m), l === 6 ? v : d) : n(m);
  }
  function v(m) {
    return m === null ? n(m) : m === 93 ? (e.consume(m), C) : A(m) ? (o = v, z(m)) : (e.consume(m), v);
  }
  function C(m) {
    return m === 93 ? (e.consume(m), y) : v(m);
  }
  function y(m) {
    return m === 62 ? M(m) : m === 93 ? (e.consume(m), y) : v(m);
  }
  function x(m) {
    return m === null || m === 62 ? M(m) : A(m) ? (o = x, z(m)) : (e.consume(m), x);
  }
  function E(m) {
    return m === null ? n(m) : m === 63 ? (e.consume(m), P) : A(m) ? (o = E, z(m)) : (e.consume(m), E);
  }
  function P(m) {
    return m === 62 ? M(m) : E(m);
  }
  function L(m) {
    return ne(m) ? (e.consume(m), w) : n(m);
  }
  function w(m) {
    return m === 45 || ee(m) ? (e.consume(m), w) : R(m);
  }
  function R(m) {
    return A(m) ? (o = R, z(m)) : j(m) ? (e.consume(m), R) : M(m);
  }
  function H(m) {
    return m === 45 || ee(m) ? (e.consume(m), H) : m === 47 || m === 62 || U(m) ? D(m) : n(m);
  }
  function D(m) {
    return m === 47 ? (e.consume(m), M) : m === 58 || m === 95 || ne(m) ? (e.consume(m), k) : A(m) ? (o = D, z(m)) : j(m) ? (e.consume(m), D) : M(m);
  }
  function k(m) {
    return m === 45 || m === 46 || m === 58 || m === 95 || ee(m) ? (e.consume(m), k) : T(m);
  }
  function T(m) {
    return m === 61 ? (e.consume(m), F) : A(m) ? (o = T, z(m)) : j(m) ? (e.consume(m), T) : D(m);
  }
  function F(m) {
    return m === null || m === 60 || m === 61 || m === 62 || m === 96 ? n(m) : m === 34 || m === 39 ? (e.consume(m), i = m, q) : A(m) ? (o = F, z(m)) : j(m) ? (e.consume(m), F) : (e.consume(m), W);
  }
  function q(m) {
    return m === i ? (e.consume(m), i = void 0, $) : m === null ? n(m) : A(m) ? (o = q, z(m)) : (e.consume(m), q);
  }
  function W(m) {
    return m === null || m === 34 || m === 39 || m === 60 || m === 61 || m === 96 ? n(m) : m === 47 || m === 62 || U(m) ? D(m) : (e.consume(m), W);
  }
  function $(m) {
    return m === 47 || m === 62 || U(m) ? D(m) : n(m);
  }
  function M(m) {
    return m === 62 ? (e.consume(m), e.exit("htmlTextData"), e.exit("htmlText"), t) : n(m);
  }
  function z(m) {
    return e.exit("htmlTextData"), e.enter("lineEnding"), e.consume(m), e.exit("lineEnding"), X;
  }
  function X(m) {
    return j(m) ? B(e, fe, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(m) : fe(m);
  }
  function fe(m) {
    return e.enter("htmlTextData"), o(m);
  }
}
var Xt = {
  name: "labelEnd",
  resolveAll: So,
  resolveTo: Co,
  tokenize: Eo
}, bo = { tokenize: Io }, wo = { tokenize: Ao }, vo = { tokenize: To };
function So(e) {
  let t = -1;
  const n = [];
  for (; ++t < e.length; ) {
    const r = e[t][1];
    if (n.push(e[t]), r.type === "labelImage" || r.type === "labelLink" || r.type === "labelEnd") {
      const i = r.type === "labelImage" ? 4 : 2;
      r.type = "data", t += i;
    }
  }
  return e.length !== n.length && ue(e, 0, e.length, n), e;
}
function Co(e, t) {
  let n = e.length, r = 0, i, l, o, a;
  for (; n--; )
    if (i = e[n][1], l) {
      if (i.type === "link" || i.type === "labelLink" && i._inactive) break;
      e[n][0] === "enter" && i.type === "labelLink" && (i._inactive = !0);
    } else if (o) {
      if (e[n][0] === "enter" && (i.type === "labelImage" || i.type === "labelLink") && !i._balanced && (l = n, i.type !== "labelLink")) {
        r = 2;
        break;
      }
    } else i.type === "labelEnd" && (o = n);
  const u = {
    type: e[l][1].type === "labelLink" ? "link" : "image",
    start: { ...e[l][1].start },
    end: { ...e[e.length - 1][1].end }
  }, s = {
    type: "label",
    start: { ...e[l][1].start },
    end: { ...e[o][1].end }
  }, f = {
    type: "labelText",
    start: { ...e[l + r + 2][1].end },
    end: { ...e[o - 2][1].start }
  };
  return a = [[
    "enter",
    u,
    t
  ], [
    "enter",
    s,
    t
  ]], a = se(a, e.slice(l + 1, l + r + 3)), a = se(a, [[
    "enter",
    f,
    t
  ]]), a = se(a, ht(t.parser.constructs.insideSpan.null, e.slice(l + r + 4, o - 3), t)), a = se(a, [
    [
      "exit",
      f,
      t
    ],
    e[o - 2],
    e[o - 1],
    [
      "exit",
      s,
      t
    ]
  ]), a = se(a, e.slice(o + 1)), a = se(a, [[
    "exit",
    u,
    t
  ]]), ue(e, l, e.length, a), e;
}
function Eo(e, t, n) {
  const r = this;
  let i = r.events.length, l, o;
  for (; i--; ) if ((r.events[i][1].type === "labelImage" || r.events[i][1].type === "labelLink") && !r.events[i][1]._balanced) {
    l = r.events[i][1];
    break;
  }
  return a;
  function a(p) {
    return l ? l._inactive ? c(p) : (o = r.parser.defined.includes(he(r.sliceSerialize({
      start: l.end,
      end: r.now()
    }))), e.enter("labelEnd"), e.enter("labelMarker"), e.consume(p), e.exit("labelMarker"), e.exit("labelEnd"), u) : n(p);
  }
  function u(p) {
    return p === 40 ? e.attempt(bo, f, o ? f : c)(p) : p === 91 ? e.attempt(wo, f, o ? s : c)(p) : o ? f(p) : c(p);
  }
  function s(p) {
    return e.attempt(vo, f, c)(p);
  }
  function f(p) {
    return t(p);
  }
  function c(p) {
    return l._balanced = !0, n(p);
  }
}
function Io(e, t, n) {
  return r;
  function r(c) {
    return e.enter("resource"), e.enter("resourceMarker"), e.consume(c), e.exit("resourceMarker"), i;
  }
  function i(c) {
    return U(c) ? We(e, l)(c) : l(c);
  }
  function l(c) {
    return c === 41 ? f(c) : Tr(e, o, a, "resourceDestination", "resourceDestinationLiteral", "resourceDestinationLiteralMarker", "resourceDestinationRaw", "resourceDestinationString", 32)(c);
  }
  function o(c) {
    return U(c) ? We(e, u)(c) : f(c);
  }
  function a(c) {
    return n(c);
  }
  function u(c) {
    return c === 34 || c === 39 || c === 40 ? Pr(e, s, n, "resourceTitle", "resourceTitleMarker", "resourceTitleString")(c) : f(c);
  }
  function s(c) {
    return U(c) ? We(e, f)(c) : f(c);
  }
  function f(c) {
    return c === 41 ? (e.enter("resourceMarker"), e.consume(c), e.exit("resourceMarker"), e.exit("resource"), t) : n(c);
  }
}
function Ao(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return Fr.call(r, e, l, o, "reference", "referenceMarker", "referenceString")(a);
  }
  function l(a) {
    return r.parser.defined.includes(he(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1))) ? t(a) : n(a);
  }
  function o(a) {
    return n(a);
  }
}
function To(e, t, n) {
  return r;
  function r(l) {
    return e.enter("reference"), e.enter("referenceMarker"), e.consume(l), e.exit("referenceMarker"), i;
  }
  function i(l) {
    return l === 93 ? (e.enter("referenceMarker"), e.consume(l), e.exit("referenceMarker"), e.exit("reference"), t) : n(l);
  }
}
var Fo = {
  name: "labelStartImage",
  resolveAll: Xt.resolveAll,
  tokenize: Po
};
function Po(e, t, n) {
  const r = this;
  return i;
  function i(a) {
    return e.enter("labelImage"), e.enter("labelImageMarker"), e.consume(a), e.exit("labelImageMarker"), l;
  }
  function l(a) {
    return a === 91 ? (e.enter("labelMarker"), e.consume(a), e.exit("labelMarker"), e.exit("labelImage"), o) : n(a);
  }
  function o(a) {
    return a === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(a) : t(a);
  }
}
var zo = {
  name: "labelStartLink",
  resolveAll: Xt.resolveAll,
  tokenize: Lo
};
function Lo(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return e.enter("labelLink"), e.enter("labelMarker"), e.consume(o), e.exit("labelMarker"), e.exit("labelLink"), l;
  }
  function l(o) {
    return o === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(o) : t(o);
  }
}
var yt = {
  name: "lineEnding",
  tokenize: Do
};
function Do(e, t) {
  return n;
  function n(r) {
    return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), B(e, t, "linePrefix");
  }
}
var lt = {
  name: "thematicBreak",
  tokenize: Mo
};
function Mo(e, t, n) {
  let r = 0, i;
  return l;
  function l(s) {
    return e.enter("thematicBreak"), o(s);
  }
  function o(s) {
    return i = s, a(s);
  }
  function a(s) {
    return s === i ? (e.enter("thematicBreakSequence"), u(s)) : r >= 3 && (s === null || A(s)) ? (e.exit("thematicBreak"), t(s)) : n(s);
  }
  function u(s) {
    return s === i ? (e.consume(s), r++, u) : (e.exit("thematicBreakSequence"), j(s) ? B(e, a, "whitespace")(s) : a(s));
  }
}
var re = {
  continuation: { tokenize: Ro },
  exit: jo,
  name: "list",
  tokenize: Oo
}, No = {
  partial: !0,
  tokenize: $o
}, _o = {
  partial: !0,
  tokenize: Bo
};
function Oo(e, t, n) {
  const r = this, i = r.events[r.events.length - 1];
  let l = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0, o = 0;
  return a;
  function a(h) {
    const d = r.containerState.type || (h === 42 || h === 43 || h === 45 ? "listUnordered" : "listOrdered");
    if (d === "listUnordered" ? !r.containerState.marker || h === r.containerState.marker : Dt(h)) {
      if (r.containerState.type || (r.containerState.type = d, e.enter(d, { _container: !0 })), d === "listUnordered")
        return e.enter("listItemPrefix"), h === 42 || h === 45 ? e.check(lt, n, s)(h) : s(h);
      if (!r.interrupt || h === 49)
        return e.enter("listItemPrefix"), e.enter("listItemValue"), u(h);
    }
    return n(h);
  }
  function u(h) {
    return Dt(h) && ++o < 10 ? (e.consume(h), u) : (!r.interrupt || o < 2) && (r.containerState.marker ? h === r.containerState.marker : h === 41 || h === 46) ? (e.exit("listItemValue"), s(h)) : n(h);
  }
  function s(h) {
    return e.enter("listItemMarker"), e.consume(h), e.exit("listItemMarker"), r.containerState.marker = r.containerState.marker || h, e.check(Je, r.interrupt ? n : f, e.attempt(No, p, c));
  }
  function f(h) {
    return r.containerState.initialBlankLine = !0, l++, p(h);
  }
  function c(h) {
    return j(h) ? (e.enter("listItemPrefixWhitespace"), e.consume(h), e.exit("listItemPrefixWhitespace"), p) : n(h);
  }
  function p(h) {
    return r.containerState.size = l + r.sliceSerialize(e.exit("listItemPrefix"), !0).length, t(h);
  }
}
function Ro(e, t, n) {
  const r = this;
  return r.containerState._closeFlow = void 0, e.check(Je, i, l);
  function i(a) {
    return r.containerState.furtherBlankLines = r.containerState.furtherBlankLines || r.containerState.initialBlankLine, B(e, t, "listItemIndent", r.containerState.size + 1)(a);
  }
  function l(a) {
    return r.containerState.furtherBlankLines || !j(a) ? (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, o(a)) : (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, e.attempt(_o, t, o)(a));
  }
  function o(a) {
    return r.containerState._closeFlow = !0, r.interrupt = void 0, B(e, e.attempt(re, t, n), "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(a);
  }
}
function Bo(e, t, n) {
  const r = this;
  return B(e, i, "listItemIndent", r.containerState.size + 1);
  function i(l) {
    const o = r.events[r.events.length - 1];
    return o && o[1].type === "listItemIndent" && o[2].sliceSerialize(o[1], !0).length === r.containerState.size ? t(l) : n(l);
  }
}
function jo(e) {
  e.exit(this.containerState.type);
}
function $o(e, t, n) {
  const r = this;
  return B(e, i, "listItemPrefixWhitespace", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 5);
  function i(l) {
    const o = r.events[r.events.length - 1];
    return !j(l) && o && o[1].type === "listItemPrefixWhitespace" ? t(l) : n(l);
  }
}
var In = {
  name: "setextUnderline",
  resolveTo: Ho,
  tokenize: qo
};
function Ho(e, t) {
  let n = e.length, r, i, l;
  for (; n--; ) if (e[n][0] === "enter") {
    if (e[n][1].type === "content") {
      r = n;
      break;
    }
    e[n][1].type === "paragraph" && (i = n);
  } else
    e[n][1].type === "content" && e.splice(n, 1), !l && e[n][1].type === "definition" && (l = n);
  const o = {
    type: "setextHeading",
    start: { ...e[r][1].start },
    end: { ...e[e.length - 1][1].end }
  };
  return e[i][1].type = "setextHeadingText", l ? (e.splice(i, 0, [
    "enter",
    o,
    t
  ]), e.splice(l + 1, 0, [
    "exit",
    e[r][1],
    t
  ]), e[r][1].end = { ...e[l][1].end }) : e[r][1] = o, e.push([
    "exit",
    o,
    t
  ]), e;
}
function qo(e, t, n) {
  const r = this;
  let i;
  return l;
  function l(s) {
    let f = r.events.length, c;
    for (; f--; ) if (r.events[f][1].type !== "lineEnding" && r.events[f][1].type !== "linePrefix" && r.events[f][1].type !== "content") {
      c = r.events[f][1].type === "paragraph";
      break;
    }
    return !r.parser.lazy[r.now().line] && (r.interrupt || c) ? (e.enter("setextHeadingLine"), i = s, o(s)) : n(s);
  }
  function o(s) {
    return e.enter("setextHeadingLineSequence"), a(s);
  }
  function a(s) {
    return s === i ? (e.consume(s), a) : (e.exit("setextHeadingLineSequence"), j(s) ? B(e, u, "lineSuffix")(s) : u(s));
  }
  function u(s) {
    return s === null || A(s) ? (e.exit("setextHeadingLine"), t(s)) : n(s);
  }
}
var Uo = { tokenize: Vo };
function Vo(e) {
  const t = this, n = e.attempt(Je, r, e.attempt(this.parser.constructs.flowInitial, i, B(e, e.attempt(this.parser.constructs.flow, i, e.attempt(Xl, i)), "linePrefix")));
  return n;
  function r(l) {
    if (l === null) {
      e.consume(l);
      return;
    }
    return e.enter("lineEndingBlank"), e.consume(l), e.exit("lineEndingBlank"), t.currentConstruct = void 0, n;
  }
  function i(l) {
    if (l === null) {
      e.consume(l);
      return;
    }
    return e.enter("lineEnding"), e.consume(l), e.exit("lineEnding"), t.currentConstruct = void 0, n;
  }
}
var Wo = { resolveAll: Lr() }, Go = zr("string"), Yo = zr("text");
function zr(e) {
  return {
    resolveAll: Lr(e === "text" ? Xo : void 0),
    tokenize: t
  };
  function t(n) {
    const r = this, i = this.parser.constructs[e], l = n.attempt(i, o, a);
    return o;
    function o(f) {
      return s(f) ? l(f) : a(f);
    }
    function a(f) {
      if (f === null) {
        n.consume(f);
        return;
      }
      return n.enter("data"), n.consume(f), u;
    }
    function u(f) {
      return s(f) ? (n.exit("data"), l(f)) : (n.consume(f), u);
    }
    function s(f) {
      if (f === null) return !0;
      const c = i[f];
      let p = -1;
      if (c) for (; ++p < c.length; ) {
        const h = c[p];
        if (!h.previous || h.previous.call(r, r.previous)) return !0;
      }
      return !1;
    }
  }
}
function Lr(e) {
  return t;
  function t(n, r) {
    let i = -1, l;
    for (; ++i <= n.length; ) l === void 0 ? n[i] && n[i][1].type === "data" && (l = i, i++) : (!n[i] || n[i][1].type !== "data") && (i !== l + 2 && (n[l][1].end = n[i - 1][1].end, n.splice(l + 2, i - l - 2), i = l + 2), l = void 0);
    return e ? e(n, r) : n;
  }
}
function Xo(e, t) {
  let n = 0;
  for (; ++n <= e.length; ) if ((n === e.length || e[n][1].type === "lineEnding") && e[n - 1][1].type === "data") {
    const r = e[n - 1][1], i = t.sliceStream(r);
    let l = i.length, o = -1, a = 0, u;
    for (; l--; ) {
      const s = i[l];
      if (typeof s == "string") {
        for (o = s.length; s.charCodeAt(o - 1) === 32; )
          a++, o--;
        if (o) break;
        o = -1;
      } else if (s === -2)
        u = !0, a++;
      else if (s !== -1) {
        l++;
        break;
      }
    }
    if (t._contentTypeTextTrailing && n === e.length && (a = 0), a) {
      const s = {
        type: n === e.length || u || a < 2 ? "lineSuffix" : "hardBreakTrailing",
        start: {
          _bufferIndex: l ? o : r.start._bufferIndex + o,
          _index: r.start._index + l,
          line: r.end.line,
          column: r.end.column - a,
          offset: r.end.offset - a
        },
        end: { ...r.end }
      };
      r.end = { ...s.start }, r.start.offset === r.end.offset ? Object.assign(r, s) : (e.splice(n, 0, [
        "enter",
        s,
        t
      ], [
        "exit",
        s,
        t
      ]), n += 2);
    }
    n++;
  }
  return e;
}
var Qo = /* @__PURE__ */ or({
  attentionMarkers: () => ia,
  contentInitial: () => Jo,
  disable: () => la,
  document: () => Ko,
  flow: () => ea,
  flowInitial: () => Zo,
  insideSpan: () => ra,
  string: () => ta,
  text: () => na
}), Ko = {
  42: re,
  43: re,
  45: re,
  48: re,
  49: re,
  50: re,
  51: re,
  52: re,
  53: re,
  54: re,
  55: re,
  56: re,
  57: re,
  62: Cr
}, Jo = { 91: eo }, Zo = {
  [-2]: dt,
  [-1]: dt,
  32: dt
}, ea = {
  35: oo,
  42: lt,
  45: [In, lt],
  60: co,
  61: In,
  95: lt,
  96: Cn,
  126: Cn
}, ta = {
  38: Ir,
  92: Er
}, na = {
  [-5]: yt,
  [-4]: yt,
  [-3]: yt,
  33: Fo,
  38: Ir,
  42: Mt,
  60: [Pl, xo],
  91: zo,
  92: [io, Er],
  93: Xt,
  95: Mt,
  96: ql
}, ra = { null: [Mt, Wo] }, ia = { null: [42, 95] }, la = { null: [] };
function oa(e, t, n) {
  let r = {
    _bufferIndex: -1,
    _index: 0,
    line: n && n.line || 1,
    column: n && n.column || 1,
    offset: n && n.offset || 0
  };
  const i = {}, l = [];
  let o = [], a = [];
  const u = {
    attempt: R(L),
    check: R(w),
    consume: x,
    enter: E,
    exit: P,
    interrupt: R(w, { interrupt: !0 })
  }, s = {
    code: null,
    containerState: {},
    defineSkip: v,
    events: [],
    now: d,
    parser: e,
    previous: null,
    sliceSerialize: p,
    sliceStream: h,
    write: c
  };
  let f = t.tokenize.call(s, u);
  return t.resolveAll && l.push(t), s;
  function c(T) {
    return o = se(o, T), C(), o[o.length - 1] !== null ? [] : (H(t, 0), s.events = ht(l, s.events, s), s.events);
  }
  function p(T, F) {
    return ua(h(T), F);
  }
  function h(T) {
    return aa(o, T);
  }
  function d() {
    const { _bufferIndex: T, _index: F, line: q, column: W, offset: $ } = r;
    return {
      _bufferIndex: T,
      _index: F,
      line: q,
      column: W,
      offset: $
    };
  }
  function v(T) {
    i[T.line] = T.column, k();
  }
  function C() {
    let T;
    for (; r._index < o.length; ) {
      const F = o[r._index];
      if (typeof F == "string")
        for (T = r._index, r._bufferIndex < 0 && (r._bufferIndex = 0); r._index === T && r._bufferIndex < F.length; ) y(F.charCodeAt(r._bufferIndex));
      else y(F);
    }
  }
  function y(T) {
    f = f(T);
  }
  function x(T) {
    A(T) ? (r.line++, r.column = 1, r.offset += T === -3 ? 2 : 1, k()) : T !== -1 && (r.column++, r.offset++), r._bufferIndex < 0 ? r._index++ : (r._bufferIndex++, r._bufferIndex === o[r._index].length && (r._bufferIndex = -1, r._index++)), s.previous = T;
  }
  function E(T, F) {
    const q = F || {};
    return q.type = T, q.start = d(), s.events.push([
      "enter",
      q,
      s
    ]), a.push(q), q;
  }
  function P(T) {
    const F = a.pop();
    return F.end = d(), s.events.push([
      "exit",
      F,
      s
    ]), F;
  }
  function L(T, F) {
    H(T, F.from);
  }
  function w(T, F) {
    F.restore();
  }
  function R(T, F) {
    return q;
    function q(W, $, M) {
      let z, X, fe, m;
      return Array.isArray(W) ? ge(W) : "tokenize" in W ? ge([W]) : be(W);
      function be(Z) {
        return je;
        function je(de) {
          const Pe = de !== null && Z[de], ze = de !== null && Z.null;
          return ge([...Array.isArray(Pe) ? Pe : Pe ? [Pe] : [], ...Array.isArray(ze) ? ze : ze ? [ze] : []])(de);
        }
      }
      function ge(Z) {
        return z = Z, X = 0, Z.length === 0 ? M : g(Z[X]);
      }
      function g(Z) {
        return je;
        function je(de) {
          return m = D(), fe = Z, Z.partial || (s.currentConstruct = Z), Z.name && s.parser.constructs.disable.null.includes(Z.name) ? Ee(de) : Z.tokenize.call(F ? Object.assign(Object.create(s), F) : s, u, we, Ee)(de);
        }
      }
      function we(Z) {
        return T(fe, m), $;
      }
      function Ee(Z) {
        return m.restore(), ++X < z.length ? g(z[X]) : M;
      }
    }
  }
  function H(T, F) {
    T.resolveAll && !l.includes(T) && l.push(T), T.resolve && ue(s.events, F, s.events.length - F, T.resolve(s.events.slice(F), s)), T.resolveTo && (s.events = T.resolveTo(s.events, s));
  }
  function D() {
    const T = d(), F = s.previous, q = s.currentConstruct, W = s.events.length, $ = Array.from(a);
    return {
      from: W,
      restore: M
    };
    function M() {
      r = T, s.previous = F, s.currentConstruct = q, s.events.length = W, a = $, k();
    }
  }
  function k() {
    r.line in i && r.column < 2 && (r.column = i[r.line], r.offset += i[r.line] - 1);
  }
}
function aa(e, t) {
  const n = t.start._index, r = t.start._bufferIndex, i = t.end._index, l = t.end._bufferIndex;
  let o;
  if (n === i) o = [e[n].slice(r, l)];
  else {
    if (o = e.slice(n, i), r > -1) {
      const a = o[0];
      typeof a == "string" ? o[0] = a.slice(r) : o.shift();
    }
    l > 0 && o.push(e[i].slice(0, l));
  }
  return o;
}
function ua(e, t) {
  let n = -1;
  const r = [];
  let i;
  for (; ++n < e.length; ) {
    const l = e[n];
    let o;
    if (typeof l == "string") o = l;
    else switch (l) {
      case -5:
        o = "\r";
        break;
      case -4:
        o = `
`;
        break;
      case -3:
        o = `\r
`;
        break;
      case -2:
        o = t ? " " : "	";
        break;
      case -1:
        if (!t && i) continue;
        o = " ";
        break;
      default:
        o = String.fromCharCode(l);
    }
    i = l === -2, r.push(o);
  }
  return r.join("");
}
function sa(e) {
  const t = {
    constructs: vr([Qo, ...(e || {}).extensions || []]),
    content: n(Sl),
    defined: [],
    document: n(El),
    flow: n(Uo),
    lazy: {},
    string: n(Go),
    text: n(Yo)
  };
  return t;
  function n(r) {
    return i;
    function i(l) {
      return oa(t, r, l);
    }
  }
}
function ca(e) {
  for (; !Ar(e); ) ;
  return e;
}
var An = /[\0\t\n\r]/g;
function fa() {
  let e = 1, t = "", n = !0, r;
  return i;
  function i(l, o, a) {
    const u = [];
    let s, f, c, p, h;
    for (l = t + (typeof l == "string" ? l.toString() : new TextDecoder(o || void 0).decode(l)), c = 0, t = "", n && (l.charCodeAt(0) === 65279 && c++, n = void 0); c < l.length; ) {
      if (An.lastIndex = c, s = An.exec(l), p = s && s.index !== void 0 ? s.index : l.length, h = l.charCodeAt(p), !s) {
        t = l.slice(c);
        break;
      }
      if (h === 10 && c === p && r)
        u.push(-3), r = void 0;
      else
        switch (r && (u.push(-5), r = void 0), c < p && (u.push(l.slice(c, p)), e += p - c), h) {
          case 0:
            u.push(65533), e++;
            break;
          case 9:
            for (f = Math.ceil(e / 4) * 4, u.push(-2); e++ < f; ) u.push(-1);
            break;
          case 10:
            u.push(-4), e = 1;
            break;
          default:
            r = !0, e = 1;
        }
      c = p + 1;
    }
    return a && (r && u.push(-5), t && u.push(t), u.push(null)), u;
  }
}
var ha = /\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;
function pa(e) {
  return e.replace(ha, ma);
}
function ma(e, t, n) {
  if (t) return t;
  if (n.charCodeAt(0) === 35) {
    const r = n.charCodeAt(1), i = r === 120 || r === 88;
    return Sr(n.slice(i ? 2 : 1), i ? 16 : 10);
  }
  return Yt(n) || e;
}
var Dr = {}.hasOwnProperty;
function ga(e, t, n) {
  return typeof t != "string" && (n = t, t = void 0), da(n)(ca(sa(n).document().write(fa()(e, t, !0))));
}
function da(e) {
  const t = {
    transforms: [],
    canContainEols: [
      "emphasis",
      "fragment",
      "heading",
      "paragraph",
      "strong"
    ],
    enter: {
      autolink: l(an),
      autolinkProtocol: D,
      autolinkEmail: D,
      atxHeading: l(rn),
      blockQuote: l(ze),
      characterEscape: D,
      characterReference: D,
      codeFenced: l(nn),
      codeFencedFenceInfo: o,
      codeFencedFenceMeta: o,
      codeIndented: l(nn, o),
      codeText: l(yi, o),
      codeTextData: D,
      data: D,
      codeFlowValue: D,
      definition: l(xi),
      definitionDestinationString: o,
      definitionLabelString: o,
      definitionTitleString: o,
      emphasis: l(ki),
      hardBreakEscape: l(ln),
      hardBreakTrailing: l(ln),
      htmlFlow: l(on, o),
      htmlFlowData: D,
      htmlText: l(on, o),
      htmlTextData: D,
      image: l(bi),
      label: o,
      link: l(an),
      listItem: l(wi),
      listItemValue: p,
      listOrdered: l(un, c),
      listUnordered: l(un),
      paragraph: l(vi),
      reference: g,
      referenceString: o,
      resourceDestinationString: o,
      resourceTitleString: o,
      setextHeading: l(rn),
      strong: l(Si),
      thematicBreak: l(Ei)
    },
    exit: {
      atxHeading: u(),
      atxHeadingSequence: L,
      autolink: u(),
      autolinkEmail: Pe,
      autolinkProtocol: de,
      blockQuote: u(),
      characterEscapeValue: k,
      characterReferenceMarkerHexadecimal: Ee,
      characterReferenceMarkerNumeric: Ee,
      characterReferenceValue: Z,
      characterReference: je,
      codeFenced: u(C),
      codeFencedFence: v,
      codeFencedFenceInfo: h,
      codeFencedFenceMeta: d,
      codeFlowValue: k,
      codeIndented: u(y),
      codeText: u($),
      codeTextData: k,
      data: k,
      definition: u(),
      definitionDestinationString: P,
      definitionLabelString: x,
      definitionTitleString: E,
      emphasis: u(),
      hardBreakEscape: u(F),
      hardBreakTrailing: u(F),
      htmlFlow: u(q),
      htmlFlowData: k,
      htmlText: u(W),
      htmlTextData: k,
      image: u(z),
      label: fe,
      labelText: X,
      lineEnding: T,
      link: u(M),
      listItem: u(),
      listOrdered: u(),
      listUnordered: u(),
      paragraph: u(),
      referenceString: we,
      resourceDestinationString: m,
      resourceTitleString: be,
      resource: ge,
      setextHeading: u(H),
      setextHeadingLineSequence: R,
      setextHeadingText: w,
      strong: u(),
      thematicBreak: u()
    }
  };
  Mr(t, (e || {}).mdastExtensions || []);
  const n = {};
  return r;
  function r(b) {
    let I = {
      type: "root",
      children: []
    };
    const N = {
      stack: [I],
      tokenStack: [],
      config: t,
      enter: a,
      exit: s,
      buffer: o,
      resume: f,
      data: n
    }, G = [];
    let Y = -1;
    for (; ++Y < b.length; ) (b[Y][1].type === "listOrdered" || b[Y][1].type === "listUnordered") && (b[Y][0] === "enter" ? G.push(Y) : Y = i(b, G.pop(), Y));
    for (Y = -1; ++Y < b.length; ) {
      const ve = t[b[Y][0]];
      Dr.call(ve, b[Y][1].type) && ve[b[Y][1].type].call(Object.assign({ sliceSerialize: b[Y][2].sliceSerialize }, N), b[Y][1]);
    }
    if (N.tokenStack.length > 0) {
      const ve = N.tokenStack[N.tokenStack.length - 1];
      (ve[1] || Tn).call(N, void 0, ve[0]);
    }
    for (I.position = {
      start: Se(b.length > 0 ? b[0][1].start : {
        line: 1,
        column: 1,
        offset: 0
      }),
      end: Se(b.length > 0 ? b[b.length - 2][1].end : {
        line: 1,
        column: 1,
        offset: 0
      })
    }, Y = -1; ++Y < t.transforms.length; ) I = t.transforms[Y](I) || I;
    return I;
  }
  function i(b, I, N) {
    let G = I - 1, Y = -1, ve = !1, Le, ye, $e, He;
    for (; ++G <= N; ) {
      const oe = b[G];
      switch (oe[1].type) {
        case "listUnordered":
        case "listOrdered":
        case "blockQuote":
          oe[0] === "enter" ? Y++ : Y--, He = void 0;
          break;
        case "lineEndingBlank":
          oe[0] === "enter" && (Le && !He && !Y && !$e && ($e = G), He = void 0);
          break;
        case "linePrefix":
        case "listItemValue":
        case "listItemMarker":
        case "listItemPrefix":
        case "listItemPrefixWhitespace":
          break;
        default:
          He = void 0;
      }
      if (!Y && oe[0] === "enter" && oe[1].type === "listItemPrefix" || Y === -1 && oe[0] === "exit" && (oe[1].type === "listUnordered" || oe[1].type === "listOrdered")) {
        if (Le) {
          let De = G;
          for (ye = void 0; De--; ) {
            const xe = b[De];
            if (xe[1].type === "lineEnding" || xe[1].type === "lineEndingBlank") {
              if (xe[0] === "exit") continue;
              ye && (b[ye][1].type = "lineEndingBlank", ve = !0), xe[1].type = "lineEnding", ye = De;
            } else if (!(xe[1].type === "linePrefix" || xe[1].type === "blockQuotePrefix" || xe[1].type === "blockQuotePrefixWhitespace" || xe[1].type === "blockQuoteMarker" || xe[1].type === "listItemIndent"))
              break;
          }
          $e && (!ye || $e < ye) && (Le._spread = !0), Le.end = Object.assign({}, ye ? b[ye][1].start : oe[1].end), b.splice(ye || G, 0, [
            "exit",
            Le,
            oe[2]
          ]), G++, N++;
        }
        if (oe[1].type === "listItemPrefix") {
          const De = {
            type: "listItem",
            _spread: !1,
            start: Object.assign({}, oe[1].start),
            end: void 0
          };
          Le = De, b.splice(G, 0, [
            "enter",
            De,
            oe[2]
          ]), G++, N++, $e = void 0, He = !0;
        }
      }
    }
    return b[I][1]._spread = ve, N;
  }
  function l(b, I) {
    return N;
    function N(G) {
      a.call(this, b(G), G), I && I.call(this, G);
    }
  }
  function o() {
    this.stack.push({
      type: "fragment",
      children: []
    });
  }
  function a(b, I, N) {
    this.stack[this.stack.length - 1].children.push(b), this.stack.push(b), this.tokenStack.push([I, N || void 0]), b.position = {
      start: Se(I.start),
      end: void 0
    };
  }
  function u(b) {
    return I;
    function I(N) {
      b && b.call(this, N), s.call(this, N);
    }
  }
  function s(b, I) {
    const N = this.stack.pop(), G = this.tokenStack.pop();
    if (G) G[0].type !== b.type && (I ? I.call(this, b, G[0]) : (G[1] || Tn).call(this, b, G[0]));
    else throw new Error("Cannot close `" + b.type + "` (" + Ve({
      start: b.start,
      end: b.end
    }) + "): it’s not open");
    N.position.end = Se(b.end);
  }
  function f() {
    return Gt(this.stack.pop());
  }
  function c() {
    this.data.expectingFirstListItemValue = !0;
  }
  function p(b) {
    if (this.data.expectingFirstListItemValue) {
      const I = this.stack[this.stack.length - 2];
      I.start = Number.parseInt(this.sliceSerialize(b), 10), this.data.expectingFirstListItemValue = void 0;
    }
  }
  function h() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.lang = b;
  }
  function d() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.meta = b;
  }
  function v() {
    this.data.flowCodeInside || (this.buffer(), this.data.flowCodeInside = !0);
  }
  function C() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.value = b.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), this.data.flowCodeInside = void 0;
  }
  function y() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.value = b.replace(/(\r?\n|\r)$/g, "");
  }
  function x(b) {
    const I = this.resume(), N = this.stack[this.stack.length - 1];
    N.label = I, N.identifier = he(this.sliceSerialize(b)).toLowerCase();
  }
  function E() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.title = b;
  }
  function P() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.url = b;
  }
  function L(b) {
    const I = this.stack[this.stack.length - 1];
    I.depth || (I.depth = this.sliceSerialize(b).length);
  }
  function w() {
    this.data.setextHeadingSlurpLineEnding = !0;
  }
  function R(b) {
    const I = this.stack[this.stack.length - 1];
    I.depth = this.sliceSerialize(b).codePointAt(0) === 61 ? 1 : 2;
  }
  function H() {
    this.data.setextHeadingSlurpLineEnding = void 0;
  }
  function D(b) {
    const I = this.stack[this.stack.length - 1].children;
    let N = I[I.length - 1];
    (!N || N.type !== "text") && (N = Ci(), N.position = {
      start: Se(b.start),
      end: void 0
    }, I.push(N)), this.stack.push(N);
  }
  function k(b) {
    const I = this.stack.pop();
    I.value += this.sliceSerialize(b), I.position.end = Se(b.end);
  }
  function T(b) {
    const I = this.stack[this.stack.length - 1];
    if (this.data.atHardBreak) {
      const N = I.children[I.children.length - 1];
      N.position.end = Se(b.end), this.data.atHardBreak = void 0;
      return;
    }
    !this.data.setextHeadingSlurpLineEnding && t.canContainEols.includes(I.type) && (D.call(this, b), k.call(this, b));
  }
  function F() {
    this.data.atHardBreak = !0;
  }
  function q() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.value = b;
  }
  function W() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.value = b;
  }
  function $() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.value = b;
  }
  function M() {
    const b = this.stack[this.stack.length - 1];
    if (this.data.inReference) {
      const I = this.data.referenceType || "shortcut";
      b.type += "Reference", b.referenceType = I, delete b.url, delete b.title;
    } else
      delete b.identifier, delete b.label;
    this.data.referenceType = void 0;
  }
  function z() {
    const b = this.stack[this.stack.length - 1];
    if (this.data.inReference) {
      const I = this.data.referenceType || "shortcut";
      b.type += "Reference", b.referenceType = I, delete b.url, delete b.title;
    } else
      delete b.identifier, delete b.label;
    this.data.referenceType = void 0;
  }
  function X(b) {
    const I = this.sliceSerialize(b), N = this.stack[this.stack.length - 2];
    N.label = pa(I), N.identifier = he(I).toLowerCase();
  }
  function fe() {
    const b = this.stack[this.stack.length - 1], I = this.resume(), N = this.stack[this.stack.length - 1];
    this.data.inReference = !0, N.type === "link" ? N.children = b.children : N.alt = I;
  }
  function m() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.url = b;
  }
  function be() {
    const b = this.resume(), I = this.stack[this.stack.length - 1];
    I.title = b;
  }
  function ge() {
    this.data.inReference = void 0;
  }
  function g() {
    this.data.referenceType = "collapsed";
  }
  function we(b) {
    const I = this.resume(), N = this.stack[this.stack.length - 1];
    N.label = I, N.identifier = he(this.sliceSerialize(b)).toLowerCase(), this.data.referenceType = "full";
  }
  function Ee(b) {
    this.data.characterReferenceType = b.type;
  }
  function Z(b) {
    const I = this.sliceSerialize(b), N = this.data.characterReferenceType;
    let G;
    N ? (G = Sr(I, N === "characterReferenceMarkerNumeric" ? 10 : 16), this.data.characterReferenceType = void 0) : G = Yt(I);
    const Y = this.stack[this.stack.length - 1];
    Y.value += G;
  }
  function je(b) {
    const I = this.stack.pop();
    I.position.end = Se(b.end);
  }
  function de(b) {
    k.call(this, b);
    const I = this.stack[this.stack.length - 1];
    I.url = this.sliceSerialize(b);
  }
  function Pe(b) {
    k.call(this, b);
    const I = this.stack[this.stack.length - 1];
    I.url = "mailto:" + this.sliceSerialize(b);
  }
  function ze() {
    return {
      type: "blockquote",
      children: []
    };
  }
  function nn() {
    return {
      type: "code",
      lang: null,
      meta: null,
      value: ""
    };
  }
  function yi() {
    return {
      type: "inlineCode",
      value: ""
    };
  }
  function xi() {
    return {
      type: "definition",
      identifier: "",
      label: null,
      title: null,
      url: ""
    };
  }
  function ki() {
    return {
      type: "emphasis",
      children: []
    };
  }
  function rn() {
    return {
      type: "heading",
      depth: 0,
      children: []
    };
  }
  function ln() {
    return { type: "break" };
  }
  function on() {
    return {
      type: "html",
      value: ""
    };
  }
  function bi() {
    return {
      type: "image",
      title: null,
      url: "",
      alt: null
    };
  }
  function an() {
    return {
      type: "link",
      title: null,
      url: "",
      children: []
    };
  }
  function un(b) {
    return {
      type: "list",
      ordered: b.type === "listOrdered",
      start: null,
      spread: b._spread,
      children: []
    };
  }
  function wi(b) {
    return {
      type: "listItem",
      spread: b._spread,
      checked: null,
      children: []
    };
  }
  function vi() {
    return {
      type: "paragraph",
      children: []
    };
  }
  function Si() {
    return {
      type: "strong",
      children: []
    };
  }
  function Ci() {
    return {
      type: "text",
      value: ""
    };
  }
  function Ei() {
    return { type: "thematicBreak" };
  }
}
function Se(e) {
  return {
    line: e.line,
    column: e.column,
    offset: e.offset
  };
}
function Mr(e, t) {
  let n = -1;
  for (; ++n < t.length; ) {
    const r = t[n];
    Array.isArray(r) ? Mr(e, r) : ya(e, r);
  }
}
function ya(e, t) {
  let n;
  for (n in t) if (Dr.call(t, n)) switch (n) {
    case "canContainEols": {
      const r = t[n];
      r && e[n].push(...r);
      break;
    }
    case "transforms": {
      const r = t[n];
      r && e[n].push(...r);
      break;
    }
    case "enter":
    case "exit": {
      const r = t[n];
      r && Object.assign(e[n], r);
      break;
    }
  }
}
function Tn(e, t) {
  throw e ? new Error("Cannot close `" + e.type + "` (" + Ve({
    start: e.start,
    end: e.end
  }) + "): a different token (`" + t.type + "`, " + Ve({
    start: t.start,
    end: t.end
  }) + ") is open") : new Error("Cannot close document, a token (`" + t.type + "`, " + Ve({
    start: t.start,
    end: t.end
  }) + ") is still open");
}
function xa(e) {
  const t = this;
  t.parser = n;
  function n(r) {
    return ga(r, {
      ...t.data("settings"),
      ...e,
      extensions: t.data("micromarkExtensions") || [],
      mdastExtensions: t.data("fromMarkdownExtensions") || []
    });
  }
}
function ka(e, t) {
  const n = {
    type: "element",
    tagName: "blockquote",
    properties: {},
    children: e.wrap(e.all(t), !0)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function ba(e, t) {
  const n = {
    type: "element",
    tagName: "br",
    properties: {},
    children: []
  };
  return e.patch(t, n), [e.applyData(t, n), {
    type: "text",
    value: `
`
  }];
}
function wa(e, t) {
  const n = t.value ? t.value + `
` : "", r = {}, i = t.lang ? t.lang.split(/\s+/) : [];
  i.length > 0 && (r.className = ["language-" + i[0]]);
  let l = {
    type: "element",
    tagName: "code",
    properties: r,
    children: [{
      type: "text",
      value: n
    }]
  };
  return t.meta && (l.data = { meta: t.meta }), e.patch(t, l), l = e.applyData(t, l), l = {
    type: "element",
    tagName: "pre",
    properties: {},
    children: [l]
  }, e.patch(t, l), l;
}
function va(e, t) {
  const n = {
    type: "element",
    tagName: "del",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Sa(e, t) {
  const n = {
    type: "element",
    tagName: "em",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Ca(e, t) {
  const n = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", r = String(t.identifier).toUpperCase(), i = Be(r.toLowerCase()), l = e.footnoteOrder.indexOf(r);
  let o, a = e.footnoteCounts.get(r);
  a === void 0 ? (a = 0, e.footnoteOrder.push(r), o = e.footnoteOrder.length) : o = l + 1, a += 1, e.footnoteCounts.set(r, a);
  const u = {
    type: "element",
    tagName: "a",
    properties: {
      href: "#" + n + "fn-" + i,
      id: n + "fnref-" + i + (a > 1 ? "-" + a : ""),
      dataFootnoteRef: !0,
      ariaDescribedBy: ["footnote-label"]
    },
    children: [{
      type: "text",
      value: String(o)
    }]
  };
  e.patch(t, u);
  const s = {
    type: "element",
    tagName: "sup",
    properties: {},
    children: [u]
  };
  return e.patch(t, s), e.applyData(t, s);
}
function Ea(e, t) {
  const n = {
    type: "element",
    tagName: "h" + t.depth,
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Ia(e, t) {
  if (e.options.allowDangerousHtml) {
    const n = {
      type: "raw",
      value: t.value
    };
    return e.patch(t, n), e.applyData(t, n);
  }
}
function Nr(e, t) {
  const n = t.referenceType;
  let r = "]";
  if (n === "collapsed" ? r += "[]" : n === "full" && (r += "[" + (t.label || t.identifier) + "]"), t.type === "imageReference") return [{
    type: "text",
    value: "![" + t.alt + r
  }];
  const i = e.all(t), l = i[0];
  l && l.type === "text" ? l.value = "[" + l.value : i.unshift({
    type: "text",
    value: "["
  });
  const o = i[i.length - 1];
  return o && o.type === "text" ? o.value += r : i.push({
    type: "text",
    value: r
  }), i;
}
function Aa(e, t) {
  const n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
  if (!r) return Nr(e, t);
  const i = {
    src: Be(r.url || ""),
    alt: t.alt
  };
  r.title !== null && r.title !== void 0 && (i.title = r.title);
  const l = {
    type: "element",
    tagName: "img",
    properties: i,
    children: []
  };
  return e.patch(t, l), e.applyData(t, l);
}
function Ta(e, t) {
  const n = { src: Be(t.url) };
  t.alt !== null && t.alt !== void 0 && (n.alt = t.alt), t.title !== null && t.title !== void 0 && (n.title = t.title);
  const r = {
    type: "element",
    tagName: "img",
    properties: n,
    children: []
  };
  return e.patch(t, r), e.applyData(t, r);
}
function Fa(e, t) {
  const n = {
    type: "text",
    value: t.value.replace(/\r?\n|\r/g, " ")
  };
  e.patch(t, n);
  const r = {
    type: "element",
    tagName: "code",
    properties: {},
    children: [n]
  };
  return e.patch(t, r), e.applyData(t, r);
}
function Pa(e, t) {
  const n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
  if (!r) return Nr(e, t);
  const i = { href: Be(r.url || "") };
  r.title !== null && r.title !== void 0 && (i.title = r.title);
  const l = {
    type: "element",
    tagName: "a",
    properties: i,
    children: e.all(t)
  };
  return e.patch(t, l), e.applyData(t, l);
}
function za(e, t) {
  const n = { href: Be(t.url) };
  t.title !== null && t.title !== void 0 && (n.title = t.title);
  const r = {
    type: "element",
    tagName: "a",
    properties: n,
    children: e.all(t)
  };
  return e.patch(t, r), e.applyData(t, r);
}
function La(e, t, n) {
  const r = e.all(t), i = n ? Da(n) : _r(t), l = {}, o = [];
  if (typeof t.checked == "boolean") {
    const f = r[0];
    let c;
    f && f.type === "element" && f.tagName === "p" ? c = f : (c = {
      type: "element",
      tagName: "p",
      properties: {},
      children: []
    }, r.unshift(c)), c.children.length > 0 && c.children.unshift({
      type: "text",
      value: " "
    }), c.children.unshift({
      type: "element",
      tagName: "input",
      properties: {
        type: "checkbox",
        checked: t.checked,
        disabled: !0
      },
      children: []
    }), l.className = ["task-list-item"];
  }
  let a = -1;
  for (; ++a < r.length; ) {
    const f = r[a];
    (i || a !== 0 || f.type !== "element" || f.tagName !== "p") && o.push({
      type: "text",
      value: `
`
    }), f.type === "element" && f.tagName === "p" && !i ? o.push(...f.children) : o.push(f);
  }
  const u = r[r.length - 1];
  u && (i || u.type !== "element" || u.tagName !== "p") && o.push({
    type: "text",
    value: `
`
  });
  const s = {
    type: "element",
    tagName: "li",
    properties: l,
    children: o
  };
  return e.patch(t, s), e.applyData(t, s);
}
function Da(e) {
  let t = !1;
  if (e.type === "list") {
    t = e.spread || !1;
    const n = e.children;
    let r = -1;
    for (; !t && ++r < n.length; ) t = _r(n[r]);
  }
  return t;
}
function _r(e) {
  const t = e.spread;
  return t ?? e.children.length > 1;
}
function Ma(e, t) {
  const n = {}, r = e.all(t);
  let i = -1;
  for (typeof t.start == "number" && t.start !== 1 && (n.start = t.start); ++i < r.length; ) {
    const o = r[i];
    if (o.type === "element" && o.tagName === "li" && o.properties && Array.isArray(o.properties.className) && o.properties.className.includes("task-list-item")) {
      n.className = ["contains-task-list"];
      break;
    }
  }
  const l = {
    type: "element",
    tagName: t.ordered ? "ol" : "ul",
    properties: n,
    children: e.wrap(r, !0)
  };
  return e.patch(t, l), e.applyData(t, l);
}
function Na(e, t) {
  const n = {
    type: "element",
    tagName: "p",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function _a(e, t) {
  const n = {
    type: "root",
    children: e.wrap(e.all(t))
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Oa(e, t) {
  const n = {
    type: "element",
    tagName: "strong",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
function Ra(e, t) {
  const n = e.all(t), r = n.shift(), i = [];
  if (r) {
    const o = {
      type: "element",
      tagName: "thead",
      properties: {},
      children: e.wrap([r], !0)
    };
    e.patch(t.children[0], o), i.push(o);
  }
  if (n.length > 0) {
    const o = {
      type: "element",
      tagName: "tbody",
      properties: {},
      children: e.wrap(n, !0)
    }, a = qt(t.children[1]), u = dr(t.children[t.children.length - 1]);
    a && u && (o.position = {
      start: a,
      end: u
    }), i.push(o);
  }
  const l = {
    type: "element",
    tagName: "table",
    properties: {},
    children: e.wrap(i, !0)
  };
  return e.patch(t, l), e.applyData(t, l);
}
function Ba(e, t, n) {
  const r = n ? n.children : void 0, i = (r ? r.indexOf(t) : 1) === 0 ? "th" : "td", l = n && n.type === "table" ? n.align : void 0, o = l ? l.length : t.children.length;
  let a = -1;
  const u = [];
  for (; ++a < o; ) {
    const f = t.children[a], c = {}, p = l ? l[a] : void 0;
    p && (c.align = p);
    let h = {
      type: "element",
      tagName: i,
      properties: c,
      children: []
    };
    f && (h.children = e.all(f), e.patch(f, h), h = e.applyData(f, h)), u.push(h);
  }
  const s = {
    type: "element",
    tagName: "tr",
    properties: {},
    children: e.wrap(u, !0)
  };
  return e.patch(t, s), e.applyData(t, s);
}
function ja(e, t) {
  const n = {
    type: "element",
    tagName: "td",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, n), e.applyData(t, n);
}
var Fn = 9, Pn = 32;
function $a(e) {
  const t = String(e), n = /\r?\n|\r/g;
  let r = n.exec(t), i = 0;
  const l = [];
  for (; r; )
    l.push(zn(t.slice(i, r.index), i > 0, !0), r[0]), i = r.index + r[0].length, r = n.exec(t);
  return l.push(zn(t.slice(i), i > 0, !1)), l.join("");
}
function zn(e, t, n) {
  let r = 0, i = e.length;
  if (t) {
    let l = e.codePointAt(r);
    for (; l === Fn || l === Pn; )
      r++, l = e.codePointAt(r);
  }
  if (n) {
    let l = e.codePointAt(i - 1);
    for (; l === Fn || l === Pn; )
      i--, l = e.codePointAt(i - 1);
  }
  return i > r ? e.slice(r, i) : "";
}
function Ha(e, t) {
  const n = {
    type: "text",
    value: $a(String(t.value))
  };
  return e.patch(t, n), e.applyData(t, n);
}
function qa(e, t) {
  const n = {
    type: "element",
    tagName: "hr",
    properties: {},
    children: []
  };
  return e.patch(t, n), e.applyData(t, n);
}
var Ua = {
  blockquote: ka,
  break: ba,
  code: wa,
  delete: va,
  emphasis: Sa,
  footnoteReference: Ca,
  heading: Ea,
  html: Ia,
  imageReference: Aa,
  image: Ta,
  inlineCode: Fa,
  linkReference: Pa,
  link: za,
  listItem: La,
  list: Ma,
  paragraph: Na,
  root: _a,
  strong: Oa,
  table: Ra,
  tableCell: ja,
  tableRow: Ba,
  text: Ha,
  thematicBreak: qa,
  toml: tt,
  yaml: tt,
  definition: tt,
  footnoteDefinition: tt
};
function tt() {
}
var Ln = typeof self == "object" ? self : globalThis, Va = (e, t) => {
  const n = (i, l) => (e.set(l, i), i), r = (i) => {
    if (e.has(i)) return e.get(i);
    const [l, o] = t[i];
    switch (l) {
      case 0:
      case -1:
        return n(o, i);
      case 1: {
        const a = n([], i);
        for (const u of o) a.push(r(u));
        return a;
      }
      case 2: {
        const a = n({}, i);
        for (const [u, s] of o) a[r(u)] = r(s);
        return a;
      }
      case 3:
        return n(new Date(o), i);
      case 4: {
        const { source: a, flags: u } = o;
        return n(new RegExp(a, u), i);
      }
      case 5: {
        const a = n(/* @__PURE__ */ new Map(), i);
        for (const [u, s] of o) a.set(r(u), r(s));
        return a;
      }
      case 6: {
        const a = n(/* @__PURE__ */ new Set(), i);
        for (const u of o) a.add(r(u));
        return a;
      }
      case 7: {
        const { name: a, message: u } = o;
        return n(new Ln[a](u), i);
      }
      case 8:
        return n(BigInt(o), i);
      case "BigInt":
        return n(Object(BigInt(o)), i);
      case "ArrayBuffer":
        return n(new Uint8Array(o).buffer, o);
      case "DataView": {
        const { buffer: a } = new Uint8Array(o);
        return n(new DataView(a), o);
      }
    }
    return n(new Ln[l](o), i);
  };
  return r;
}, Dn = (e) => Va(/* @__PURE__ */ new Map(), e)(0), Me = "", { toString: Wa } = {}, { keys: Ga } = Object, Ue = (e) => {
  const t = typeof e;
  if (t !== "object" || !e) return [0, t];
  const n = Wa.call(e).slice(8, -1);
  switch (n) {
    case "Array":
      return [1, Me];
    case "Object":
      return [2, Me];
    case "Date":
      return [3, Me];
    case "RegExp":
      return [4, Me];
    case "Map":
      return [5, Me];
    case "Set":
      return [6, Me];
    case "DataView":
      return [1, n];
  }
  return n.includes("Array") ? [1, n] : n.includes("Error") ? [7, n] : [2, n];
}, nt = ([e, t]) => e === 0 && (t === "function" || t === "symbol"), Ya = (e, t, n, r) => {
  const i = (o, a) => {
    const u = r.push(o) - 1;
    return n.set(a, u), u;
  }, l = (o) => {
    if (n.has(o)) return n.get(o);
    let [a, u] = Ue(o);
    switch (a) {
      case 0: {
        let f = o;
        switch (u) {
          case "bigint":
            a = 8, f = o.toString();
            break;
          case "function":
          case "symbol":
            if (e) throw new TypeError("unable to serialize " + u);
            f = null;
            break;
          case "undefined":
            return i([-1], o);
        }
        return i([a, f], o);
      }
      case 1: {
        if (u) {
          let p = o;
          return u === "DataView" ? p = new Uint8Array(o.buffer) : u === "ArrayBuffer" && (p = new Uint8Array(o)), i([u, [...p]], o);
        }
        const f = [], c = i([a, f], o);
        for (const p of o) f.push(l(p));
        return c;
      }
      case 2: {
        if (u) switch (u) {
          case "BigInt":
            return i([u, o.toString()], o);
          case "Boolean":
          case "Number":
          case "String":
            return i([u, o.valueOf()], o);
        }
        if (t && "toJSON" in o) return l(o.toJSON());
        const f = [], c = i([a, f], o);
        for (const p of Ga(o)) (e || !nt(Ue(o[p]))) && f.push([l(p), l(o[p])]);
        return c;
      }
      case 3:
        return i([a, o.toISOString()], o);
      case 4: {
        const { source: f, flags: c } = o;
        return i([a, {
          source: f,
          flags: c
        }], o);
      }
      case 5: {
        const f = [], c = i([a, f], o);
        for (const [p, h] of o) (e || !(nt(Ue(p)) || nt(Ue(h)))) && f.push([l(p), l(h)]);
        return c;
      }
      case 6: {
        const f = [], c = i([a, f], o);
        for (const p of o) (e || !nt(Ue(p))) && f.push(l(p));
        return c;
      }
    }
    const { message: s } = o;
    return i([a, {
      name: u,
      message: s
    }], o);
  };
  return l;
}, Mn = (e, { json: t, lossy: n } = {}) => {
  const r = [];
  return Ya(!(t || n), !!t, /* @__PURE__ */ new Map(), r)(e), r;
}, at = typeof structuredClone == "function" ? (e, t) => t && ("json" in t || "lossy" in t) ? Dn(Mn(e, t)) : structuredClone(e) : (e, t) => Dn(Mn(e, t));
function Xa(e, t) {
  const n = [{
    type: "text",
    value: "↩"
  }];
  return t > 1 && n.push({
    type: "element",
    tagName: "sup",
    properties: {},
    children: [{
      type: "text",
      value: String(t)
    }]
  }), n;
}
function Qa(e, t) {
  return "Back to reference " + (e + 1) + (t > 1 ? "-" + t : "");
}
function Ka(e) {
  const t = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", n = e.options.footnoteBackContent || Xa, r = e.options.footnoteBackLabel || Qa, i = e.options.footnoteLabel || "Footnotes", l = e.options.footnoteLabelTagName || "h2", o = e.options.footnoteLabelProperties || { className: ["sr-only"] }, a = [];
  let u = -1;
  for (; ++u < e.footnoteOrder.length; ) {
    const s = e.footnoteById.get(e.footnoteOrder[u]);
    if (!s) continue;
    const f = e.all(s), c = String(s.identifier).toUpperCase(), p = Be(c.toLowerCase());
    let h = 0;
    const d = [], v = e.footnoteCounts.get(c);
    for (; v !== void 0 && ++h <= v; ) {
      d.length > 0 && d.push({
        type: "text",
        value: " "
      });
      let x = typeof n == "string" ? n : n(u, h);
      typeof x == "string" && (x = {
        type: "text",
        value: x
      }), d.push({
        type: "element",
        tagName: "a",
        properties: {
          href: "#" + t + "fnref-" + p + (h > 1 ? "-" + h : ""),
          dataFootnoteBackref: "",
          ariaLabel: typeof r == "string" ? r : r(u, h),
          className: ["data-footnote-backref"]
        },
        children: Array.isArray(x) ? x : [x]
      });
    }
    const C = f[f.length - 1];
    if (C && C.type === "element" && C.tagName === "p") {
      const x = C.children[C.children.length - 1];
      x && x.type === "text" ? x.value += " " : C.children.push({
        type: "text",
        value: " "
      }), C.children.push(...d);
    } else f.push(...d);
    const y = {
      type: "element",
      tagName: "li",
      properties: { id: t + "fn-" + p },
      children: e.wrap(f, !0)
    };
    e.patch(s, y), a.push(y);
  }
  if (a.length !== 0)
    return {
      type: "element",
      tagName: "section",
      properties: {
        dataFootnotes: !0,
        className: ["footnotes"]
      },
      children: [
        {
          type: "element",
          tagName: l,
          properties: {
            ...at(o),
            id: "footnote-label"
          },
          children: [{
            type: "text",
            value: i
          }]
        },
        {
          type: "text",
          value: `
`
        },
        {
          type: "element",
          tagName: "ol",
          properties: {},
          children: e.wrap(a, !0)
        },
        {
          type: "text",
          value: `
`
        }
      ]
    };
}
var Ze = (function(e) {
  if (e == null) return tu;
  if (typeof e == "function") return pt(e);
  if (typeof e == "object") return Array.isArray(e) ? Ja(e) : Za(e);
  if (typeof e == "string") return eu(e);
  throw new Error("Expected function, string, or object as test");
});
function Ja(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; ) t[n] = Ze(e[n]);
  return pt(r);
  function r(...i) {
    let l = -1;
    for (; ++l < t.length; ) if (t[l].apply(this, i)) return !0;
    return !1;
  }
}
function Za(e) {
  const t = e;
  return pt(n);
  function n(r) {
    const i = r;
    let l;
    for (l in e) if (i[l] !== t[l]) return !1;
    return !0;
  }
}
function eu(e) {
  return pt(t);
  function t(n) {
    return n && n.type === e;
  }
}
function pt(e) {
  return t;
  function t(n, r, i) {
    return !!(nu(n) && e.call(this, n, typeof r == "number" ? r : void 0, i || void 0));
  }
}
function tu() {
  return !0;
}
function nu(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
var Or = [];
var ru = "skip";
function Qt(e, t, n, r) {
  let i;
  typeof t == "function" && typeof n != "function" ? (r = n, n = t) : i = t;
  const l = Ze(i), o = r ? -1 : 1;
  a(e, void 0, [])();
  function a(u, s, f) {
    const c = u && typeof u == "object" ? u : {};
    if (typeof c.type == "string") {
      const h = typeof c.tagName == "string" ? c.tagName : typeof c.name == "string" ? c.name : void 0;
      Object.defineProperty(p, "name", { value: "node (" + (u.type + (h ? "<" + h + ">" : "")) + ")" });
    }
    return p;
    function p() {
      let h = Or, d, v, C;
      if ((!t || l(u, s, f[f.length - 1] || void 0)) && (h = iu(n(u, f)), h[0] === !1))
        return h;
      if ("children" in u && u.children) {
        const y = u;
        if (y.children && h[0] !== "skip")
          for (v = (r ? y.children.length : -1) + o, C = f.concat(y); v > -1 && v < y.children.length; ) {
            const x = y.children[v];
            if (d = a(x, v, C)(), d[0] === !1) return d;
            v = typeof d[1] == "number" ? d[1] : v + o;
          }
      }
      return h;
    }
  }
}
function iu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [!0, e] : e == null ? Or : [e];
}
function Kt(e, t, n, r) {
  let i, l, o;
  typeof t == "function" && typeof n != "function" ? (l = void 0, o = t, i = n) : (l = t, o = n, i = r), Qt(e, l, a, i);
  function a(u, s) {
    const f = s[s.length - 1], c = f ? f.children.indexOf(u) : void 0;
    return o(u, c, f);
  }
}
var Nt = {}.hasOwnProperty, lu = {};
function ou(e, t) {
  const n = t || lu, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), l = {
    all: a,
    applyData: uu,
    definitionById: r,
    footnoteById: i,
    footnoteCounts: /* @__PURE__ */ new Map(),
    footnoteOrder: [],
    handlers: {
      ...Ua,
      ...n.handlers
    },
    one: o,
    options: n,
    patch: au,
    wrap: cu
  };
  return Kt(e, function(u) {
    if (u.type === "definition" || u.type === "footnoteDefinition") {
      const s = u.type === "definition" ? r : i, f = String(u.identifier).toUpperCase();
      s.has(f) || s.set(f, u);
    }
  }), l;
  function o(u, s) {
    const f = u.type, c = l.handlers[f];
    if (Nt.call(l.handlers, f) && c) return c(l, u, s);
    if (l.options.passThrough && l.options.passThrough.includes(f)) {
      if ("children" in u) {
        const { children: p, ...h } = u, d = at(h);
        return d.children = l.all(u), d;
      }
      return at(u);
    }
    return (l.options.unknownHandler || su)(l, u, s);
  }
  function a(u) {
    const s = [];
    if ("children" in u) {
      const f = u.children;
      let c = -1;
      for (; ++c < f.length; ) {
        const p = l.one(f[c], u);
        if (p) {
          if (c && f[c - 1].type === "break" && (!Array.isArray(p) && p.type === "text" && (p.value = Nn(p.value)), !Array.isArray(p) && p.type === "element")) {
            const h = p.children[0];
            h && h.type === "text" && (h.value = Nn(h.value));
          }
          Array.isArray(p) ? s.push(...p) : s.push(p);
        }
      }
    }
    return s;
  }
}
function au(e, t) {
  e.position && (t.position = Yi(e));
}
function uu(e, t) {
  let n = t;
  if (e && e.data) {
    const r = e.data.hName, i = e.data.hChildren, l = e.data.hProperties;
    typeof r == "string" && (n.type === "element" ? n.tagName = r : n = {
      type: "element",
      tagName: r,
      properties: {},
      children: "children" in n ? n.children : [n]
    }), n.type === "element" && l && Object.assign(n.properties, at(l)), "children" in n && n.children && i !== null && i !== void 0 && (n.children = i);
  }
  return n;
}
function su(e, t) {
  const n = t.data || {}, r = "value" in t && !(Nt.call(n, "hProperties") || Nt.call(n, "hChildren")) ? {
    type: "text",
    value: t.value
  } : {
    type: "element",
    tagName: "div",
    properties: {},
    children: e.all(t)
  };
  return e.patch(t, r), e.applyData(t, r);
}
function cu(e, t) {
  const n = [];
  let r = -1;
  for (t && n.push({
    type: "text",
    value: `
`
  }); ++r < e.length; )
    r && n.push({
      type: "text",
      value: `
`
    }), n.push(e[r]);
  return t && e.length > 0 && n.push({
    type: "text",
    value: `
`
  }), n;
}
function Nn(e) {
  let t = 0, n = e.charCodeAt(t);
  for (; n === 9 || n === 32; )
    t++, n = e.charCodeAt(t);
  return e.slice(t);
}
function _n(e, t) {
  const n = ou(e, t), r = n.one(e, void 0), i = Ka(n), l = Array.isArray(r) ? {
    type: "root",
    children: r
  } : r || {
    type: "root",
    children: []
  };
  return i && ("children" in l, l.children.push({
    type: "text",
    value: `
`
  }, i)), l;
}
function fu(e, t) {
  return e && "run" in e ? async function(n, r) {
    const i = _n(n, {
      file: r,
      ...t
    });
    await e.run(i, r);
  } : function(n, r) {
    return _n(n, {
      file: r,
      ...e || t
    });
  };
}
function On(e) {
  if (e) throw e;
}
var hu = /* @__PURE__ */ Qe(((e, t) => {
  var n = Object.prototype.hasOwnProperty, r = Object.prototype.toString, i = Object.defineProperty, l = Object.getOwnPropertyDescriptor, o = function(c) {
    return typeof Array.isArray == "function" ? Array.isArray(c) : r.call(c) === "[object Array]";
  }, a = function(c) {
    if (!c || r.call(c) !== "[object Object]") return !1;
    var p = n.call(c, "constructor"), h = c.constructor && c.constructor.prototype && n.call(c.constructor.prototype, "isPrototypeOf");
    if (c.constructor && !p && !h) return !1;
    var d;
    for (d in c) ;
    return typeof d > "u" || n.call(c, d);
  }, u = function(c, p) {
    i && p.name === "__proto__" ? i(c, p.name, {
      enumerable: !0,
      configurable: !0,
      value: p.newValue,
      writable: !0
    }) : c[p.name] = p.newValue;
  }, s = function(c, p) {
    if (p === "__proto__")
      if (n.call(c, p)) {
        if (l) return l(c, p).value;
      } else return;
    return c[p];
  };
  t.exports = function f() {
    var c, p, h, d, v, C, y = arguments[0], x = 1, E = arguments.length, P = !1;
    for (typeof y == "boolean" && (P = y, y = arguments[1] || {}, x = 2), (y == null || typeof y != "object" && typeof y != "function") && (y = {}); x < E; ++x)
      if (c = arguments[x], c != null) for (p in c)
        h = s(y, p), d = s(c, p), y !== d && (P && d && (a(d) || (v = o(d))) ? (v ? (v = !1, C = h && o(h) ? h : []) : C = h && a(h) ? h : {}, u(y, {
          name: p,
          newValue: f(P, C, d)
        })) : typeof d < "u" && u(y, {
          name: p,
          newValue: d
        }));
    return y;
  };
})), xt = /* @__PURE__ */ $t(hu(), 1);
function _t(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = Object.getPrototypeOf(e);
  return (t === null || t === Object.prototype || Object.getPrototypeOf(t) === null) && !(Symbol.toStringTag in e) && !(Symbol.iterator in e);
}
function pu() {
  const e = [], t = {
    run: n,
    use: r
  };
  return t;
  function n(...i) {
    let l = -1;
    const o = i.pop();
    if (typeof o != "function") throw new TypeError("Expected function as last argument, not " + o);
    a(null, ...i);
    function a(u, ...s) {
      const f = e[++l];
      let c = -1;
      if (u) {
        o(u);
        return;
      }
      for (; ++c < i.length; ) (s[c] === null || s[c] === void 0) && (s[c] = i[c]);
      i = s, f ? mu(f, a)(...s) : o(null, ...s);
    }
  }
  function r(i) {
    if (typeof i != "function") throw new TypeError("Expected `middelware` to be a function, not " + i);
    return e.push(i), t;
  }
}
function mu(e, t) {
  let n;
  return r;
  function r(...o) {
    const a = e.length > o.length;
    let u;
    a && o.push(i);
    try {
      u = e.apply(this, o);
    } catch (s) {
      const f = s;
      if (a && n) throw f;
      return i(f);
    }
    a || (u && u.then && typeof u.then == "function" ? u.then(l, i) : u instanceof Error ? i(u) : l(u));
  }
  function i(o, ...a) {
    n || (n = !0, t(o, ...a));
  }
  function l(o) {
    i(null, o);
  }
}
var pe = {
  basename: gu,
  dirname: du,
  extname: yu,
  join: xu,
  sep: "/"
};
function gu(e, t) {
  if (t !== void 0 && typeof t != "string") throw new TypeError('"ext" argument must be a string');
  et(e);
  let n = 0, r = -1, i = e.length, l;
  if (t === void 0 || t.length === 0 || t.length > e.length) {
    for (; i--; ) if (e.codePointAt(i) === 47) {
      if (l) {
        n = i + 1;
        break;
      }
    } else r < 0 && (l = !0, r = i + 1);
    return r < 0 ? "" : e.slice(n, r);
  }
  if (t === e) return "";
  let o = -1, a = t.length - 1;
  for (; i--; ) if (e.codePointAt(i) === 47) {
    if (l) {
      n = i + 1;
      break;
    }
  } else
    o < 0 && (l = !0, o = i + 1), a > -1 && (e.codePointAt(i) === t.codePointAt(a--) ? a < 0 && (r = i) : (a = -1, r = o));
  return n === r ? r = o : r < 0 && (r = e.length), e.slice(n, r);
}
function du(e) {
  if (et(e), e.length === 0) return ".";
  let t = -1, n = e.length, r;
  for (; --n; ) if (e.codePointAt(n) === 47) {
    if (r) {
      t = n;
      break;
    }
  } else r || (r = !0);
  return t < 0 ? e.codePointAt(0) === 47 ? "/" : "." : t === 1 && e.codePointAt(0) === 47 ? "//" : e.slice(0, t);
}
function yu(e) {
  et(e);
  let t = e.length, n = -1, r = 0, i = -1, l = 0, o;
  for (; t--; ) {
    const a = e.codePointAt(t);
    if (a === 47) {
      if (o) {
        r = t + 1;
        break;
      }
      continue;
    }
    n < 0 && (o = !0, n = t + 1), a === 46 ? i < 0 ? i = t : l !== 1 && (l = 1) : i > -1 && (l = -1);
  }
  return i < 0 || n < 0 || l === 0 || l === 1 && i === n - 1 && i === r + 1 ? "" : e.slice(i, n);
}
function xu(...e) {
  let t = -1, n;
  for (; ++t < e.length; )
    et(e[t]), e[t] && (n = n === void 0 ? e[t] : n + "/" + e[t]);
  return n === void 0 ? "." : ku(n);
}
function ku(e) {
  et(e);
  const t = e.codePointAt(0) === 47;
  let n = bu(e, !t);
  return n.length === 0 && !t && (n = "."), n.length > 0 && e.codePointAt(e.length - 1) === 47 && (n += "/"), t ? "/" + n : n;
}
function bu(e, t) {
  let n = "", r = 0, i = -1, l = 0, o = -1, a, u;
  for (; ++o <= e.length; ) {
    if (o < e.length) a = e.codePointAt(o);
    else {
      if (a === 47) break;
      a = 47;
    }
    if (a === 47) {
      if (!(i === o - 1 || l === 1))
        if (i !== o - 1 && l === 2) {
          if (n.length < 2 || r !== 2 || n.codePointAt(n.length - 1) !== 46 || n.codePointAt(n.length - 2) !== 46) {
            if (n.length > 2) {
              if (u = n.lastIndexOf("/"), u !== n.length - 1) {
                u < 0 ? (n = "", r = 0) : (n = n.slice(0, u), r = n.length - 1 - n.lastIndexOf("/")), i = o, l = 0;
                continue;
              }
            } else if (n.length > 0) {
              n = "", r = 0, i = o, l = 0;
              continue;
            }
          }
          t && (n = n.length > 0 ? n + "/.." : "..", r = 2);
        } else
          n.length > 0 ? n += "/" + e.slice(i + 1, o) : n = e.slice(i + 1, o), r = o - i - 1;
      i = o, l = 0;
    } else a === 46 && l > -1 ? l++ : l = -1;
  }
  return n;
}
function et(e) {
  if (typeof e != "string") throw new TypeError("Path must be a string. Received " + JSON.stringify(e));
}
var wu = { cwd: vu };
function vu() {
  return "/";
}
function Ot(e) {
  return !!(e !== null && typeof e == "object" && "href" in e && e.href && "protocol" in e && e.protocol && e.auth === void 0);
}
function Su(e) {
  if (typeof e == "string") e = new URL(e);
  else if (!Ot(e)) {
    const t = /* @__PURE__ */ new TypeError('The "path" argument must be of type string or an instance of URL. Received `' + e + "`");
    throw t.code = "ERR_INVALID_ARG_TYPE", t;
  }
  if (e.protocol !== "file:") {
    const t = /* @__PURE__ */ new TypeError("The URL must be of scheme file");
    throw t.code = "ERR_INVALID_URL_SCHEME", t;
  }
  return Cu(e);
}
function Cu(e) {
  if (e.hostname !== "") {
    const r = /* @__PURE__ */ new TypeError('File URL host must be "localhost" or empty on darwin');
    throw r.code = "ERR_INVALID_FILE_URL_HOST", r;
  }
  const t = e.pathname;
  let n = -1;
  for (; ++n < t.length; ) if (t.codePointAt(n) === 37 && t.codePointAt(n + 1) === 50) {
    const r = t.codePointAt(n + 2);
    if (r === 70 || r === 102) {
      const i = /* @__PURE__ */ new TypeError("File URL path must not include encoded / characters");
      throw i.code = "ERR_INVALID_FILE_URL_PATH", i;
    }
  }
  return decodeURIComponent(t);
}
var kt = [
  "history",
  "path",
  "basename",
  "stem",
  "extname",
  "dirname"
], Rr = class {
  constructor(e) {
    let t;
    e ? Ot(e) ? t = { path: e } : typeof e == "string" || Eu(e) ? t = { value: e } : t = e : t = {}, this.cwd = "cwd" in t ? "" : wu.cwd(), this.data = {}, this.history = [], this.messages = [], this.value, this.map, this.result, this.stored;
    let n = -1;
    for (; ++n < kt.length; ) {
      const i = kt[n];
      i in t && t[i] !== void 0 && t[i] !== null && (this[i] = i === "history" ? [...t[i]] : t[i]);
    }
    let r;
    for (r in t) kt.includes(r) || (this[r] = t[r]);
  }
  get basename() {
    return typeof this.path == "string" ? pe.basename(this.path) : void 0;
  }
  set basename(e) {
    wt(e, "basename"), bt(e, "basename"), this.path = pe.join(this.dirname || "", e);
  }
  get dirname() {
    return typeof this.path == "string" ? pe.dirname(this.path) : void 0;
  }
  set dirname(e) {
    Rn(this.basename, "dirname"), this.path = pe.join(e || "", this.basename);
  }
  get extname() {
    return typeof this.path == "string" ? pe.extname(this.path) : void 0;
  }
  set extname(e) {
    if (bt(e, "extname"), Rn(this.dirname, "extname"), e) {
      if (e.codePointAt(0) !== 46) throw new Error("`extname` must start with `.`");
      if (e.includes(".", 1)) throw new Error("`extname` cannot contain multiple dots");
    }
    this.path = pe.join(this.dirname, this.stem + (e || ""));
  }
  get path() {
    return this.history[this.history.length - 1];
  }
  set path(e) {
    Ot(e) && (e = Su(e)), wt(e, "path"), this.path !== e && this.history.push(e);
  }
  get stem() {
    return typeof this.path == "string" ? pe.basename(this.path, this.extname) : void 0;
  }
  set stem(e) {
    wt(e, "stem"), bt(e, "stem"), this.path = pe.join(this.dirname || "", e + (this.extname || ""));
  }
  fail(e, t, n) {
    const r = this.message(e, t, n);
    throw r.fatal = !0, r;
  }
  info(e, t, n) {
    const r = this.message(e, t, n);
    return r.fatal = void 0, r;
  }
  message(e, t, n) {
    const r = new te(e, t, n);
    return this.path && (r.name = this.path + ":" + r.name, r.file = this.path), r.fatal = !1, this.messages.push(r), r;
  }
  toString(e) {
    return this.value === void 0 ? "" : typeof this.value == "string" ? this.value : new TextDecoder(e || void 0).decode(this.value);
  }
};
function bt(e, t) {
  if (e && e.includes(pe.sep)) throw new Error("`" + t + "` cannot be a path: did not expect `" + pe.sep + "`");
}
function wt(e, t) {
  if (!e) throw new Error("`" + t + "` cannot be empty");
}
function Rn(e, t) {
  if (!e) throw new Error("Setting `" + t + "` requires `path` to be set too");
}
function Eu(e) {
  return !!(e && typeof e == "object" && "byteLength" in e && "byteOffset" in e);
}
var Iu = (function(e) {
  const t = this.constructor.prototype, n = t[e], r = function() {
    return n.apply(r, arguments);
  };
  return Object.setPrototypeOf(r, t), r;
}), Au = {}.hasOwnProperty, Tu = class Br extends Iu {
  constructor() {
    super("copy"), this.Compiler = void 0, this.Parser = void 0, this.attachers = [], this.compiler = void 0, this.freezeIndex = -1, this.frozen = void 0, this.namespace = {}, this.parser = void 0, this.transformers = pu();
  }
  copy() {
    const t = new Br();
    let n = -1;
    for (; ++n < this.attachers.length; ) {
      const r = this.attachers[n];
      t.use(...r);
    }
    return t.data((0, xt.default)(!0, {}, this.namespace)), t;
  }
  data(t, n) {
    return typeof t == "string" ? arguments.length === 2 ? (Ct("data", this.frozen), this.namespace[t] = n, this) : Au.call(this.namespace, t) && this.namespace[t] || void 0 : t ? (Ct("data", this.frozen), this.namespace = t, this) : this.namespace;
  }
  freeze() {
    if (this.frozen) return this;
    const t = this;
    for (; ++this.freezeIndex < this.attachers.length; ) {
      const [n, ...r] = this.attachers[this.freezeIndex];
      if (r[0] === !1) continue;
      r[0] === !0 && (r[0] = void 0);
      const i = n.call(t, ...r);
      typeof i == "function" && this.transformers.use(i);
    }
    return this.frozen = !0, this.freezeIndex = Number.POSITIVE_INFINITY, this;
  }
  parse(t) {
    this.freeze();
    const n = rt(t), r = this.parser || this.Parser;
    return vt("parse", r), r(String(n), n);
  }
  process(t, n) {
    const r = this;
    return this.freeze(), vt("process", this.parser || this.Parser), St("process", this.compiler || this.Compiler), n ? i(void 0, n) : new Promise(i);
    function i(l, o) {
      const a = rt(t), u = r.parse(a);
      r.run(u, a, function(f, c, p) {
        if (f || !c || !p) return s(f);
        const h = c, d = r.stringify(h, p);
        zu(d) ? p.value = d : p.result = d, s(f, p);
      });
      function s(f, c) {
        f || !c ? o(f) : l ? l(c) : n(void 0, c);
      }
    }
  }
  processSync(t) {
    let n = !1, r;
    return this.freeze(), vt("processSync", this.parser || this.Parser), St("processSync", this.compiler || this.Compiler), this.process(t, i), jn("processSync", "process", n), r;
    function i(l, o) {
      n = !0, On(l), r = o;
    }
  }
  run(t, n, r) {
    Bn(t), this.freeze();
    const i = this.transformers;
    return !r && typeof n == "function" && (r = n, n = void 0), r ? l(void 0, r) : new Promise(l);
    function l(o, a) {
      const u = rt(n);
      i.run(t, u, s);
      function s(f, c, p) {
        const h = c || t;
        f ? a(f) : o ? o(h) : r(void 0, h, p);
      }
    }
  }
  runSync(t, n) {
    let r = !1, i;
    return this.run(t, n, l), jn("runSync", "run", r), i;
    function l(o, a) {
      On(o), i = a, r = !0;
    }
  }
  stringify(t, n) {
    this.freeze();
    const r = rt(n), i = this.compiler || this.Compiler;
    return St("stringify", i), Bn(t), i(t, r);
  }
  use(t, ...n) {
    const r = this.attachers, i = this.namespace;
    if (Ct("use", this.frozen), t != null)
      if (typeof t == "function") u(t, n);
      else if (typeof t == "object") Array.isArray(t) ? a(t) : o(t);
      else throw new TypeError("Expected usable value, not `" + t + "`");
    return this;
    function l(s) {
      if (typeof s == "function") u(s, []);
      else if (typeof s == "object") if (Array.isArray(s)) {
        const [f, ...c] = s;
        u(f, c);
      } else o(s);
      else throw new TypeError("Expected usable value, not `" + s + "`");
    }
    function o(s) {
      if (!("plugins" in s) && !("settings" in s)) throw new Error("Expected usable value but received an empty preset, which is probably a mistake: presets typically come with `plugins` and sometimes with `settings`, but this has neither");
      a(s.plugins), s.settings && (i.settings = (0, xt.default)(!0, i.settings, s.settings));
    }
    function a(s) {
      let f = -1;
      if (s != null)
        if (Array.isArray(s)) for (; ++f < s.length; ) {
          const c = s[f];
          l(c);
        }
        else throw new TypeError("Expected a list of plugins, not `" + s + "`");
    }
    function u(s, f) {
      let c = -1, p = -1;
      for (; ++c < r.length; ) if (r[c][0] === s) {
        p = c;
        break;
      }
      if (p === -1) r.push([s, ...f]);
      else if (f.length > 0) {
        let [h, ...d] = f;
        const v = r[p][1];
        _t(v) && _t(h) && (h = (0, xt.default)(!0, v, h)), r[p] = [
          s,
          h,
          ...d
        ];
      }
    }
  }
}, Fu = new Tu().freeze();
function vt(e, t) {
  if (typeof t != "function") throw new TypeError("Cannot `" + e + "` without `parser`");
}
function St(e, t) {
  if (typeof t != "function") throw new TypeError("Cannot `" + e + "` without `compiler`");
}
function Ct(e, t) {
  if (t) throw new Error("Cannot call `" + e + "` on a frozen processor.\nCreate a new processor first, by calling it: use `processor()` instead of `processor`.");
}
function Bn(e) {
  if (!_t(e) || typeof e.type != "string") throw new TypeError("Expected node, got `" + e + "`");
}
function jn(e, t, n) {
  if (!n) throw new Error("`" + e + "` finished async. Use `" + t + "` instead");
}
function rt(e) {
  return Pu(e) ? e : new Rr(e);
}
function Pu(e) {
  return !!(e && typeof e == "object" && "message" in e && "messages" in e);
}
function zu(e) {
  return typeof e == "string" || Lu(e);
}
function Lu(e) {
  return !!(e && typeof e == "object" && "byteLength" in e && "byteOffset" in e);
}
var _ = Ai(), $n = [], Hn = { allowDangerousHtml: !0 }, Du = /^(https?|ircs?|mailto|xmpp)$/i, Mu = [
  {
    from: "astPlugins",
    id: "remove-buggy-html-in-markdown-parser"
  },
  {
    from: "allowDangerousHtml",
    id: "remove-buggy-html-in-markdown-parser"
  },
  {
    from: "allowNode",
    id: "replace-allownode-allowedtypes-and-disallowedtypes",
    to: "allowElement"
  },
  {
    from: "allowedTypes",
    id: "replace-allownode-allowedtypes-and-disallowedtypes",
    to: "allowedElements"
  },
  {
    from: "className",
    id: "remove-classname"
  },
  {
    from: "disallowedTypes",
    id: "replace-allownode-allowedtypes-and-disallowedtypes",
    to: "disallowedElements"
  },
  {
    from: "escapeHtml",
    id: "remove-buggy-html-in-markdown-parser"
  },
  {
    from: "includeElementIndex",
    id: "#remove-includeelementindex"
  },
  {
    from: "includeNodeIndex",
    id: "change-includenodeindex-to-includeelementindex"
  },
  {
    from: "linkTarget",
    id: "remove-linktarget"
  },
  {
    from: "plugins",
    id: "change-plugins-to-remarkplugins",
    to: "remarkPlugins"
  },
  {
    from: "rawSourcePos",
    id: "#remove-rawsourcepos"
  },
  {
    from: "renderers",
    id: "change-renderers-to-components",
    to: "components"
  },
  {
    from: "source",
    id: "change-source-to-children",
    to: "children"
  },
  {
    from: "sourcePos",
    id: "#remove-sourcepos"
  },
  {
    from: "transformImageUri",
    id: "#add-urltransform",
    to: "urlTransform"
  },
  {
    from: "transformLinkUri",
    id: "#add-urltransform",
    to: "urlTransform"
  }
];
function Nu(e) {
  const t = _u(e), n = Ou(e);
  return Ru(t.runSync(t.parse(n), n), e);
}
function _u(e) {
  const t = e.rehypePlugins || $n, n = e.remarkPlugins || $n, r = e.remarkRehypeOptions ? {
    ...e.remarkRehypeOptions,
    ...Hn
  } : Hn;
  return Fu().use(xa).use(n).use(fu, r).use(t);
}
function Ou(e) {
  const t = e.children || "", n = new Rr();
  return typeof t == "string" ? n.value = t : "" + t, n;
}
function Ru(e, t) {
  const n = t.allowedElements, r = t.allowElement, i = t.components, l = t.disallowedElements, o = t.skipHtml, a = t.unwrapDisallowed, u = t.urlTransform || Bu;
  for (const f of Mu) Object.hasOwn(t, f.from) && "" + f.from + (f.to ? "use `" + f.to + "` instead" : "remove it") + f.id;
  return Kt(e, s), el(e, {
    Fragment: _.Fragment,
    components: i,
    ignoreInvalidStyle: !0,
    jsx: _.jsx,
    jsxs: _.jsxs,
    passKeys: !0,
    passNode: !0
  });
  function s(f, c, p) {
    if (f.type === "raw" && p && typeof c == "number")
      return o ? p.children.splice(c, 1) : p.children[c] = {
        type: "text",
        value: f.value
      }, c;
    if (f.type === "element") {
      let h;
      for (h in gt) if (Object.hasOwn(gt, h) && Object.hasOwn(f.properties, h)) {
        const d = f.properties[h], v = gt[h];
        (v === null || v.includes(f.tagName)) && (f.properties[h] = u(String(d || ""), h, f));
      }
    }
    if (f.type === "element") {
      let h = n ? !n.includes(f.tagName) : l ? l.includes(f.tagName) : !1;
      if (!h && r && typeof c == "number" && (h = !r(f, c, p)), h && p && typeof c == "number")
        return a && f.children ? p.children.splice(c, 1, ...f.children) : p.children.splice(c, 1), c;
    }
  }
}
function Bu(e) {
  const t = e.indexOf(":"), n = e.indexOf("?"), r = e.indexOf("#"), i = e.indexOf("/");
  return t === -1 || i !== -1 && t > i || n !== -1 && t > n || r !== -1 && t > r || Du.test(e.slice(0, t)) ? e : "";
}
var qn = /[#.]/g;
function ju(e, t) {
  const n = e || "", r = {};
  let i = 0, l, o;
  for (; i < n.length; ) {
    qn.lastIndex = i;
    const a = qn.exec(n), u = n.slice(i, a ? a.index : n.length);
    u && (l ? l === "#" ? r.id = u : Array.isArray(r.className) ? r.className.push(u) : r.className = [u] : o = u, i += u.length), a && (l = a[0], i++);
  }
  return {
    type: "element",
    tagName: o || t || "div",
    properties: r,
    children: []
  };
}
function jr(e, t, n) {
  const r = n ? Uu(n) : void 0;
  function i(l, o, ...a) {
    let u;
    if (l == null) {
      u = {
        type: "root",
        children: []
      };
      const s = o;
      a.unshift(s);
    } else {
      u = ju(l, t);
      const s = u.tagName.toLowerCase(), f = r ? r.get(s) : void 0;
      if (u.tagName = f || s, $u(o)) a.unshift(o);
      else for (const [c, p] of Object.entries(o)) Hu(e, u.properties, c, p);
    }
    for (const s of a) Rt(u.children, s);
    return u.type === "element" && u.tagName === "template" && (u.content = {
      type: "root",
      children: u.children
    }, u.children = []), u;
  }
  return i;
}
function $u(e) {
  if (e === null || typeof e != "object" || Array.isArray(e)) return !0;
  if (typeof e.type != "string") return !1;
  const t = e, n = Object.keys(e);
  for (const r of n) {
    const i = t[r];
    if (i && typeof i == "object") {
      if (!Array.isArray(i)) return !0;
      const l = i;
      for (const o of l) if (typeof o != "number" && typeof o != "string") return !0;
    }
  }
  return !!("children" in e && Array.isArray(e.children));
}
function Hu(e, t, n, r) {
  const i = mr(e, n);
  let l;
  if (r != null) {
    if (typeof r == "number") {
      if (Number.isNaN(r)) return;
      l = r;
    } else typeof r == "boolean" ? l = r : typeof r == "string" ? i.spaceSeparated ? l = gn(r) : i.commaSeparated ? l = cn(r) : i.commaOrSpaceSeparated ? l = gn(cn(r).join(" ")) : l = Un(i, i.property, r) : Array.isArray(r) ? l = [...r] : l = i.property === "style" ? qu(r) : String(r);
    if (Array.isArray(l)) {
      const o = [];
      for (const a of l) o.push(Un(i, i.property, a));
      l = o;
    }
    i.property === "className" && Array.isArray(t.className) && (l = t.className.concat(l)), t[i.property] = l;
  }
}
function Rt(e, t) {
  if (t != null)
    if (typeof t == "number" || typeof t == "string") e.push({
      type: "text",
      value: String(t)
    });
    else if (Array.isArray(t)) for (const n of t) Rt(e, n);
    else if (typeof t == "object" && "type" in t) t.type === "root" ? Rt(e, t.children) : e.push(t);
    else throw new Error("Expected node, nodes, or string, got `" + t + "`");
}
function Un(e, t, n) {
  if (typeof n == "string") {
    if (e.number && n && !Number.isNaN(Number(n))) return Number(n);
    if ((e.boolean || e.overloadedBoolean) && (n === "" || Ge(n) === Ge(t))) return !0;
  }
  return n;
}
function qu(e) {
  const t = [];
  for (const [n, r] of Object.entries(e)) t.push([n, r].join(": "));
  return t.join("; ");
}
function Uu(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e) t.set(n.toLowerCase(), n);
  return t;
}
var Vu = [
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "solidColor",
  "textArea",
  "textPath"
], Wu = jr(gr, "div"), Gu = jr(ct, "g", Vu), Et = {
  html: "http://www.w3.org/1999/xhtml",
  mathml: "http://www.w3.org/1998/Math/MathML",
  svg: "http://www.w3.org/2000/svg",
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};
function Yu(e, t) {
  return $r(e, t || {}) || {
    type: "root",
    children: []
  };
}
function $r(e, t) {
  const n = Xu(e, t);
  return n && t.afterTransform && t.afterTransform(e, n), n;
}
function Xu(e, t) {
  switch (e.nodeType) {
    case 1:
      return Zu(e, t);
    case 3:
      return Ku(e);
    case 8:
      return Ju(e);
    case 9:
      return Vn(e, t);
    case 10:
      return Qu();
    case 11:
      return Vn(e, t);
    default:
      return;
  }
}
function Vn(e, t) {
  return {
    type: "root",
    children: Hr(e, t)
  };
}
function Qu() {
  return { type: "doctype" };
}
function Ku(e) {
  return {
    type: "text",
    value: e.nodeValue || ""
  };
}
function Ju(e) {
  return {
    type: "comment",
    value: e.nodeValue || ""
  };
}
function Zu(e, t) {
  const n = e.namespaceURI, r = n === Et.svg ? Gu : Wu, i = n === Et.html ? e.tagName.toLowerCase() : e.tagName, l = n === Et.html && i === "template" ? e.content : e, o = e.getAttributeNames(), a = {};
  let u = -1;
  for (; ++u < o.length; ) a[o[u]] = e.getAttribute(o[u]) || "";
  return r(i, a, Hr(l, t));
}
function Hr(e, t) {
  const n = e.childNodes, r = [];
  let i = -1;
  for (; ++i < n.length; ) {
    const l = $r(n[i], t);
    l !== void 0 && r.push(l);
  }
  return r;
}
var es = new DOMParser();
function ts(e, t) {
  return Yu(t?.fragment ? ns(e) : es.parseFromString(e, "text/html"));
}
function ns(e) {
  const t = document.createElement("template");
  return t.innerHTML = e, t.content;
}
var Wn = (function(e, t, n) {
  const r = Ze(n);
  if (!e || !e.type || !e.children) throw new Error("Expected parent node");
  if (typeof t == "number") {
    if (t < 0 || t === Number.POSITIVE_INFINITY) throw new Error("Expected positive finite number as index");
  } else if (t = e.children.indexOf(t), t < 0) throw new Error("Expected child node or index");
  for (; ++t < e.children.length; ) if (r(e.children[t], t, e)) return e.children[t];
}), Fe = (function(e) {
  if (e == null) return ls;
  if (typeof e == "string") return is(e);
  if (typeof e == "object") return rs(e);
  if (typeof e == "function") return Jt(e);
  throw new Error("Expected function, string, or array as `test`");
});
function rs(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; ) t[n] = Fe(e[n]);
  return Jt(r);
  function r(...i) {
    let l = -1;
    for (; ++l < t.length; ) if (t[l].apply(this, i)) return !0;
    return !1;
  }
}
function is(e) {
  return Jt(t);
  function t(n) {
    return n.tagName === e;
  }
}
function Jt(e) {
  return t;
  function t(n, r, i) {
    return !!(os(n) && e.call(this, n, typeof r == "number" ? r : void 0, i || void 0));
  }
}
function ls(e) {
  return !!(e && typeof e == "object" && "type" in e && e.type === "element" && "tagName" in e && typeof e.tagName == "string");
}
function os(e) {
  return e !== null && typeof e == "object" && "type" in e && "tagName" in e;
}
var Gn = /\n/g, Yn = /[\t ]+/g, Bt = Fe("br"), Xn = Fe(ms), as = Fe("p"), Qn = Fe("tr"), us = Fe([
  "datalist",
  "head",
  "noembed",
  "noframes",
  "noscript",
  "rp",
  "script",
  "style",
  "template",
  "title",
  ps,
  gs
]), qr = Fe([
  "address",
  "article",
  "aside",
  "blockquote",
  "body",
  "caption",
  "center",
  "dd",
  "dialog",
  "dir",
  "dl",
  "dt",
  "div",
  "figure",
  "figcaption",
  "footer",
  "form,",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hgroup",
  "hr",
  "html",
  "legend",
  "li",
  "listing",
  "main",
  "menu",
  "nav",
  "ol",
  "p",
  "plaintext",
  "pre",
  "section",
  "ul",
  "xmp"
]);
function ss(e, t) {
  const n = t || {}, r = "children" in e ? e.children : [], i = qr(e), l = Wr(e, {
    whitespace: n.whitespace || "normal",
    breakBefore: !1,
    breakAfter: !1
  }), o = [];
  (e.type === "text" || e.type === "comment") && o.push(...Vr(e, {
    whitespace: l,
    breakBefore: !0,
    breakAfter: !0
  }));
  let a = -1;
  for (; ++a < r.length; ) o.push(...Ur(r[a], e, {
    whitespace: l,
    breakBefore: a ? void 0 : i,
    breakAfter: a < r.length - 1 ? Bt(r[a + 1]) : i
  }));
  const u = [];
  let s;
  for (a = -1; ++a < o.length; ) {
    const f = o[a];
    typeof f == "number" ? s !== void 0 && f > s && (s = f) : f && (s !== void 0 && s > -1 && u.push(`
`.repeat(s) || " "), s = -1, u.push(f));
  }
  return u.join("");
}
function Ur(e, t, n) {
  return e.type === "element" ? cs(e, t, n) : e.type === "text" ? n.whitespace === "normal" ? Vr(e, n) : fs(e) : [];
}
function cs(e, t, n) {
  const r = Wr(e, n), i = e.children || [];
  let l = -1, o = [];
  if (us(e)) return o;
  let a, u;
  for (Bt(e) || Qn(e) && Wn(t, e, Qn) ? u = `
` : as(e) ? (a = 2, u = 2) : qr(e) && (a = 1, u = 1); ++l < i.length; ) o = o.concat(Ur(i[l], e, {
    whitespace: r,
    breakBefore: l ? void 0 : a,
    breakAfter: l < i.length - 1 ? Bt(i[l + 1]) : u
  }));
  return Xn(e) && Wn(t, e, Xn) && o.push("	"), a && o.unshift(a), u && o.push(u), o;
}
function Vr(e, t) {
  const n = String(e.value), r = [], i = [];
  let l = 0;
  for (; l <= n.length; ) {
    Gn.lastIndex = l;
    const u = Gn.exec(n), s = u && "index" in u ? u.index : n.length;
    r.push(hs(n.slice(l, s).replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, ""), l === 0 ? t.breakBefore : !0, s === n.length ? t.breakAfter : !0)), l = s + 1;
  }
  let o = -1, a;
  for (; ++o < r.length; ) r[o].charCodeAt(r[o].length - 1) === 8203 || o < r.length - 1 && r[o + 1].charCodeAt(0) === 8203 ? (i.push(r[o]), a = void 0) : r[o] ? (typeof a == "number" && i.push(a), i.push(r[o]), a = 0) : (o === 0 || o === r.length - 1) && i.push(0);
  return i;
}
function fs(e) {
  return [String(e.value)];
}
function hs(e, t, n) {
  const r = [];
  let i = 0, l;
  for (; i < e.length; ) {
    Yn.lastIndex = i;
    const o = Yn.exec(e);
    l = o ? o.index : e.length, !i && !l && o && !t && r.push(""), i !== l && r.push(e.slice(i, l)), i = o ? l + o[0].length : l;
  }
  return i !== l && !n && r.push(""), r.join(" ");
}
function Wr(e, t) {
  if (e.type === "element") {
    const n = e.properties || {};
    switch (e.tagName) {
      case "listing":
      case "plaintext":
      case "xmp":
        return "pre";
      case "nobr":
        return "nowrap";
      case "pre":
        return n.wrap ? "pre-wrap" : "pre";
      case "td":
      case "th":
        return n.noWrap ? "nowrap" : t.whitespace;
      case "textarea":
        return "pre-wrap";
      default:
    }
  }
  return t.whitespace;
}
function ps(e) {
  return !!(e.properties || {}).hidden;
}
function ms(e) {
  return e.tagName === "td" || e.tagName === "th";
}
function gs(e) {
  return e.tagName === "dialog" && !(e.properties || {}).open;
}
var ds = {}, ys = [];
function xs(e) {
  const t = e || ds;
  return function(n, r) {
    Qt(n, "element", function(i, l) {
      const o = Array.isArray(i.properties.className) ? i.properties.className : ys, a = o.includes("language-math"), u = o.includes("math-display"), s = o.includes("math-inline");
      let f = u;
      if (!a && !u && !s) return;
      let c = l[l.length - 1], p = i;
      if (i.tagName === "code" && a && c && c.type === "element" && c.tagName === "pre" && (p = c, c = l[l.length - 2], f = !0), !c) return;
      const h = ss(p, { whitespace: "pre" });
      let d;
      try {
        d = sn.renderToString(h, {
          ...t,
          displayMode: f,
          throwOnError: !0
        });
      } catch (C) {
        const y = C, x = y.name.toLowerCase();
        r.message("Could not render math with KaTeX", {
          ancestors: [...l, i],
          cause: y,
          place: i.position,
          ruleId: x,
          source: "rehype-katex"
        });
        try {
          d = sn.renderToString(h, {
            ...t,
            displayMode: f,
            strict: "ignore",
            throwOnError: !1
          });
        } catch {
          d = [{
            type: "element",
            tagName: "span",
            properties: {
              className: ["katex-error"],
              style: "color:" + (t.errorColor || "#cc0000"),
              title: String(C)
            },
            children: [{
              type: "text",
              value: h
            }]
          }];
        }
      }
      typeof d == "string" && (d = ts(d, { fragment: !0 }).children);
      const v = c.children.indexOf(p);
      return c.children.splice(v, 1, ...d), ru;
    });
  };
}
function Kn(e, t) {
  const n = String(e);
  if (typeof t != "string") throw new TypeError("Expected character");
  let r = 0, i = n.indexOf(t);
  for (; i !== -1; )
    r++, i = n.indexOf(t, i + t.length);
  return r;
}
function ks(e) {
  if (typeof e != "string") throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
function bs(e, t, n) {
  const r = Ze((n || {}).ignore || []), i = ws(t);
  let l = -1;
  for (; ++l < i.length; ) Qt(e, "text", o);
  function o(u, s) {
    let f = -1, c;
    for (; ++f < s.length; ) {
      const p = s[f], h = c ? c.children : void 0;
      if (r(p, h ? h.indexOf(p) : void 0, c)) return;
      c = p;
    }
    if (c) return a(u, s);
  }
  function a(u, s) {
    const f = s[s.length - 1], c = i[l][0], p = i[l][1];
    let h = 0;
    const d = f.children.indexOf(u);
    let v = !1, C = [];
    c.lastIndex = 0;
    let y = c.exec(u.value);
    for (; y; ) {
      const x = y.index, E = {
        index: y.index,
        input: y.input,
        stack: [...s, u]
      };
      let P = p(...y, E);
      if (typeof P == "string" && (P = P.length > 0 ? {
        type: "text",
        value: P
      } : void 0), P === !1 ? c.lastIndex = x + 1 : (h !== x && C.push({
        type: "text",
        value: u.value.slice(h, x)
      }), Array.isArray(P) ? C.push(...P) : P && C.push(P), h = x + y[0].length, v = !0), !c.global) break;
      y = c.exec(u.value);
    }
    return v ? (h < u.value.length && C.push({
      type: "text",
      value: u.value.slice(h)
    }), f.children.splice(d, 1, ...C)) : C = [u], d + C.length;
  }
}
function ws(e) {
  const t = [];
  if (!Array.isArray(e)) throw new TypeError("Expected find and replace tuple or list of tuples");
  const n = !e[0] || Array.isArray(e[0]) ? e : [e];
  let r = -1;
  for (; ++r < n.length; ) {
    const i = n[r];
    t.push([vs(i[0]), Ss(i[1])]);
  }
  return t;
}
function vs(e) {
  return typeof e == "string" ? new RegExp(ks(e), "g") : e;
}
function Ss(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
var It = "phrasing", At = [
  "autolink",
  "link",
  "image",
  "label"
];
function Cs() {
  return {
    transforms: [zs],
    enter: {
      literalAutolink: Is,
      literalAutolinkEmail: Tt,
      literalAutolinkHttp: Tt,
      literalAutolinkWww: Tt
    },
    exit: {
      literalAutolink: Ps,
      literalAutolinkEmail: Fs,
      literalAutolinkHttp: As,
      literalAutolinkWww: Ts
    }
  };
}
function Es() {
  return { unsafe: [
    {
      character: "@",
      before: "[+\\-.\\w]",
      after: "[\\-.\\w]",
      inConstruct: It,
      notInConstruct: At
    },
    {
      character: ".",
      before: "[Ww]",
      after: "[\\-.\\w]",
      inConstruct: It,
      notInConstruct: At
    },
    {
      character: ":",
      before: "[ps]",
      after: "\\/",
      inConstruct: It,
      notInConstruct: At
    }
  ] };
}
function Is(e) {
  this.enter({
    type: "link",
    title: null,
    url: "",
    children: []
  }, e);
}
function Tt(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function As(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Ts(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Fs(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Ps(e) {
  this.exit(e);
}
function zs(e) {
  bs(e, [[/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Ls], [new RegExp("(?<=^|\\s|\\p{P}|\\p{S})([-.\\w+]+)@([-\\w]+(?:\\.[-\\w]+)+)", "gu"), Ds]], { ignore: ["link", "linkReference"] });
}
function Ls(e, t, n, r, i) {
  let l = "";
  if (!Gr(i) || (/^w/i.test(t) && (n = t + n, t = "", l = "http://"), !Ms(n))) return !1;
  const o = Ns(n + r);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: l + t + o[0],
    children: [{
      type: "text",
      value: t + o[0]
    }]
  };
  return o[1] ? [a, {
    type: "text",
    value: o[1]
  }] : a;
}
function Ds(e, t, n, r) {
  return !Gr(r, !0) || /[-\d_]$/.test(n) ? !1 : {
    type: "link",
    title: null,
    url: "mailto:" + t + "@" + n,
    children: [{
      type: "text",
      value: t + "@" + n
    }]
  };
}
function Ms(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Ns(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t) return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], r = n.indexOf(")");
  const i = Kn(e, "(");
  let l = Kn(e, ")");
  for (; r !== -1 && i > l; )
    e += n.slice(0, r + 1), n = n.slice(r + 1), r = n.indexOf(")"), l++;
  return [e, n];
}
function Gr(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Ae(n) || ft(n)) && (!t || n !== 47);
}
Yr.peek = Us;
function _s() {
  this.buffer();
}
function Os(e) {
  this.enter({
    type: "footnoteReference",
    identifier: "",
    label: ""
  }, e);
}
function Rs() {
  this.buffer();
}
function Bs(e) {
  this.enter({
    type: "footnoteDefinition",
    identifier: "",
    label: "",
    children: []
  }, e);
}
function js(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = he(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function $s(e) {
  this.exit(e);
}
function Hs(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = he(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function qs(e) {
  this.exit(e);
}
function Us() {
  return "[";
}
function Yr(e, t, n, r) {
  const i = n.createTracker(r);
  let l = i.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return l += i.move(n.safe(n.associationId(e), {
    after: "]",
    before: l
  })), a(), o(), l += i.move("]"), l;
}
function Vs() {
  return {
    enter: {
      gfmFootnoteCallString: _s,
      gfmFootnoteCall: Os,
      gfmFootnoteDefinitionLabelString: Rs,
      gfmFootnoteDefinition: Bs
    },
    exit: {
      gfmFootnoteCallString: js,
      gfmFootnoteCall: $s,
      gfmFootnoteDefinitionLabelString: Hs,
      gfmFootnoteDefinition: qs
    }
  };
}
function Ws(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: {
      footnoteDefinition: n,
      footnoteReference: Yr
    },
    unsafe: [{
      character: "[",
      inConstruct: [
        "label",
        "phrasing",
        "reference"
      ]
    }]
  };
  function n(r, i, l, o) {
    const a = l.createTracker(o);
    let u = a.move("[^");
    const s = l.enter("footnoteDefinition"), f = l.enter("label");
    return u += a.move(l.safe(l.associationId(r), {
      before: u,
      after: "]"
    })), f(), u += a.move("]:"), r.children && r.children.length > 0 && (a.shift(4), u += a.move((t ? `
` : " ") + l.indentLines(l.containerFlow(r, a.current()), t ? Xr : Gs))), s(), u;
  }
}
function Gs(e, t, n) {
  return t === 0 ? e : Xr(e, t, n);
}
function Xr(e, t, n) {
  return (n ? "" : "    ") + e;
}
var Ys = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Qr.peek = Zs;
function Xs() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Ks },
    exit: { strikethrough: Js }
  };
}
function Qs() {
  return {
    unsafe: [{
      character: "~",
      inConstruct: "phrasing",
      notInConstruct: Ys
    }],
    handlers: { delete: Qr }
  };
}
function Ks(e) {
  this.enter({
    type: "delete",
    children: []
  }, e);
}
function Js(e) {
  this.exit(e);
}
function Qr(e, t, n, r) {
  const i = n.createTracker(r), l = n.enter("strikethrough");
  let o = i.move("~~");
  return o += n.containerPhrasing(e, {
    ...i.current(),
    before: o,
    after: "~"
  }), o += i.move("~~"), l(), o;
}
function Zs() {
  return "~";
}
function ec(e) {
  return e.length;
}
function tc(e, t) {
  const n = t || {}, r = (n.align || []).concat(), i = n.stringLength || ec, l = [], o = [], a = [], u = [];
  let s = 0, f = -1;
  for (; ++f < e.length; ) {
    const v = [], C = [];
    let y = -1;
    for (e[f].length > s && (s = e[f].length); ++y < e[f].length; ) {
      const x = nc(e[f][y]);
      if (n.alignDelimiters !== !1) {
        const E = i(x);
        C[y] = E, (u[y] === void 0 || E > u[y]) && (u[y] = E);
      }
      v.push(x);
    }
    o[f] = v, a[f] = C;
  }
  let c = -1;
  if (typeof r == "object" && "length" in r) for (; ++c < s; ) l[c] = Jn(r[c]);
  else {
    const v = Jn(r);
    for (; ++c < s; ) l[c] = v;
  }
  c = -1;
  const p = [], h = [];
  for (; ++c < s; ) {
    const v = l[c];
    let C = "", y = "";
    v === 99 ? (C = ":", y = ":") : v === 108 ? C = ":" : v === 114 && (y = ":");
    let x = n.alignDelimiters === !1 ? 1 : Math.max(1, u[c] - C.length - y.length);
    const E = C + "-".repeat(x) + y;
    n.alignDelimiters !== !1 && (x = C.length + x + y.length, x > u[c] && (u[c] = x), h[c] = x), p[c] = E;
  }
  o.splice(1, 0, p), a.splice(1, 0, h), f = -1;
  const d = [];
  for (; ++f < o.length; ) {
    const v = o[f], C = a[f];
    c = -1;
    const y = [];
    for (; ++c < s; ) {
      const x = v[c] || "";
      let E = "", P = "";
      if (n.alignDelimiters !== !1) {
        const L = u[c] - (C[c] || 0), w = l[c];
        w === 114 ? E = " ".repeat(L) : w === 99 ? L % 2 ? (E = " ".repeat(L / 2 + 0.5), P = " ".repeat(L / 2 - 0.5)) : (E = " ".repeat(L / 2), P = E) : P = " ".repeat(L);
      }
      n.delimiterStart !== !1 && !c && y.push("|"), n.padding !== !1 && !(n.alignDelimiters === !1 && x === "") && (n.delimiterStart !== !1 || c) && y.push(" "), n.alignDelimiters !== !1 && y.push(E), y.push(x), n.alignDelimiters !== !1 && y.push(P), n.padding !== !1 && y.push(" "), (n.delimiterEnd !== !1 || c !== s - 1) && y.push("|");
    }
    d.push(n.delimiterEnd === !1 ? y.join("").replace(/ +$/, "") : y.join(""));
  }
  return d.join(`
`);
}
function nc(e) {
  return e == null ? "" : String(e);
}
function Jn(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function rc(e, t, n, r) {
  const i = n.enter("blockquote"), l = n.createTracker(r);
  l.move("> "), l.shift(2);
  const o = n.indentLines(n.containerFlow(e, l.current()), ic);
  return i(), o;
}
function ic(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function lc(e, t) {
  return Zn(e, t.inConstruct, !0) && !Zn(e, t.notInConstruct, !1);
}
function Zn(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0) return n;
  let r = -1;
  for (; ++r < t.length; ) if (e.includes(t[r])) return !0;
  return !1;
}
function er(e, t, n, r) {
  let i = -1;
  for (; ++i < n.unsafe.length; ) if (n.unsafe[i].character === `
` && lc(n.stack, n.unsafe[i])) return /[ \t]/.test(r.before) ? "" : " ";
  return `\\
`;
}
function Kr(e, t) {
  const n = String(e);
  let r = n.indexOf(t), i = r, l = 0, o = 0;
  if (typeof t != "string") throw new TypeError("Expected substring");
  for (; r !== -1; )
    r === i ? ++l > o && (o = l) : l = 1, i = r + t.length, r = n.indexOf(t, i);
  return o;
}
function oc(e, t) {
  return !!(t.options.fences === !1 && e.value && !e.lang && /[^ \r\n]/.test(e.value) && !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function ac(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~") throw new Error("Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`");
  return t;
}
function uc(e, t, n, r) {
  const i = ac(n), l = e.value || "", o = i === "`" ? "GraveAccent" : "Tilde";
  if (oc(e, n)) {
    const c = n.enter("codeIndented"), p = n.indentLines(l, sc);
    return c(), p;
  }
  const a = n.createTracker(r), u = i.repeat(Math.max(Kr(l, i) + 1, 3)), s = n.enter("codeFenced");
  let f = a.move(u);
  if (e.lang) {
    const c = n.enter(`codeFencedLang${o}`);
    f += a.move(n.safe(e.lang, {
      before: f,
      after: " ",
      encode: ["`"],
      ...a.current()
    })), c();
  }
  if (e.lang && e.meta) {
    const c = n.enter(`codeFencedMeta${o}`);
    f += a.move(" "), f += a.move(n.safe(e.meta, {
      before: f,
      after: `
`,
      encode: ["`"],
      ...a.current()
    })), c();
  }
  return f += a.move(`
`), l && (f += a.move(l + `
`)), f += a.move(u), s(), f;
}
function sc(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Zt(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'") throw new Error("Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`");
  return t;
}
function cc(e, t, n, r) {
  const i = Zt(n), l = i === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
  let a = n.enter("label");
  const u = n.createTracker(r);
  let s = u.move("[");
  return s += u.move(n.safe(n.associationId(e), {
    before: s,
    after: "]",
    ...u.current()
  })), s += u.move("]: "), a(), !e.url || /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), s += u.move("<"), s += u.move(n.safe(e.url, {
    before: s,
    after: ">",
    ...u.current()
  })), s += u.move(">")) : (a = n.enter("destinationRaw"), s += u.move(n.safe(e.url, {
    before: s,
    after: e.title ? " " : `
`,
    ...u.current()
  }))), a(), e.title && (a = n.enter(`title${l}`), s += u.move(" " + i), s += u.move(n.safe(e.title, {
    before: s,
    after: i,
    ...u.current()
  })), s += u.move(i), a()), o(), s;
}
function fc(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_") throw new Error("Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`");
  return t;
}
function Xe(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function ut(e, t, n) {
  const r = Oe(e), i = Oe(t);
  return r === void 0 ? i === void 0 ? n === "_" ? {
    inside: !0,
    outside: !0
  } : {
    inside: !1,
    outside: !1
  } : i === 1 ? {
    inside: !0,
    outside: !0
  } : {
    inside: !1,
    outside: !0
  } : r === 1 ? i === void 0 ? {
    inside: !1,
    outside: !1
  } : i === 1 ? {
    inside: !0,
    outside: !0
  } : {
    inside: !1,
    outside: !1
  } : i === void 0 ? {
    inside: !1,
    outside: !1
  } : i === 1 ? {
    inside: !0,
    outside: !1
  } : {
    inside: !1,
    outside: !1
  };
}
Jr.peek = hc;
function Jr(e, t, n, r) {
  const i = fc(n), l = n.enter("emphasis"), o = n.createTracker(r), a = o.move(i);
  let u = o.move(n.containerPhrasing(e, {
    after: i,
    before: a,
    ...o.current()
  }));
  const s = u.charCodeAt(0), f = ut(r.before.charCodeAt(r.before.length - 1), s, i);
  f.inside && (u = Xe(s) + u.slice(1));
  const c = u.charCodeAt(u.length - 1), p = ut(r.after.charCodeAt(0), c, i);
  p.inside && (u = u.slice(0, -1) + Xe(c));
  const h = o.move(i);
  return l(), n.attentionEncodeSurroundingInfo = {
    after: p.outside,
    before: f.outside
  }, a + u + h;
}
function hc(e, t, n) {
  return n.options.emphasis || "*";
}
function pc(e, t) {
  let n = !1;
  return Kt(e, function(r) {
    if ("value" in r && /\r?\n|\r/.test(r.value) || r.type === "break")
      return n = !0, !1;
  }), !!((!e.depth || e.depth < 3) && Gt(e) && (t.options.setext || n));
}
function mc(e, t, n, r) {
  const i = Math.max(Math.min(6, e.depth || 1), 1), l = n.createTracker(r);
  if (pc(e, n)) {
    const f = n.enter("headingSetext"), c = n.enter("phrasing"), p = n.containerPhrasing(e, {
      ...l.current(),
      before: `
`,
      after: `
`
    });
    return c(), f(), p + `
` + (i === 1 ? "=" : "-").repeat(p.length - (Math.max(p.lastIndexOf("\r"), p.lastIndexOf(`
`)) + 1));
  }
  const o = "#".repeat(i), a = n.enter("headingAtx"), u = n.enter("phrasing");
  l.move(o + " ");
  let s = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...l.current()
  });
  return /^[\t ]/.test(s) && (s = Xe(s.charCodeAt(0)) + s.slice(1)), s = s ? o + " " + s : o, n.options.closeAtx && (s += " " + o), u(), a(), s;
}
Zr.peek = gc;
function Zr(e) {
  return e.value || "";
}
function gc() {
  return "<";
}
ei.peek = dc;
function ei(e, t, n, r) {
  const i = Zt(n), l = i === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
  let a = n.enter("label");
  const u = n.createTracker(r);
  let s = u.move("![");
  return s += u.move(n.safe(e.alt, {
    before: s,
    after: "]",
    ...u.current()
  })), s += u.move("]("), a(), !e.url && e.title || /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), s += u.move("<"), s += u.move(n.safe(e.url, {
    before: s,
    after: ">",
    ...u.current()
  })), s += u.move(">")) : (a = n.enter("destinationRaw"), s += u.move(n.safe(e.url, {
    before: s,
    after: e.title ? " " : ")",
    ...u.current()
  }))), a(), e.title && (a = n.enter(`title${l}`), s += u.move(" " + i), s += u.move(n.safe(e.title, {
    before: s,
    after: i,
    ...u.current()
  })), s += u.move(i), a()), s += u.move(")"), o(), s;
}
function dc() {
  return "!";
}
ti.peek = yc;
function ti(e, t, n, r) {
  const i = e.referenceType, l = n.enter("imageReference");
  let o = n.enter("label");
  const a = n.createTracker(r);
  let u = a.move("![");
  const s = n.safe(e.alt, {
    before: u,
    after: "]",
    ...a.current()
  });
  u += a.move(s + "]["), o();
  const f = n.stack;
  n.stack = [], o = n.enter("reference");
  const c = n.safe(n.associationId(e), {
    before: u,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = f, l(), i === "full" || !s || s !== c ? u += a.move(c + "]") : i === "shortcut" ? u = u.slice(0, -1) : u += a.move("]"), u;
}
function yc() {
  return "!";
}
ni.peek = xc;
function ni(e, t, n) {
  let r = e.value || "", i = "`", l = -1;
  for (; new RegExp("(^|[^`])" + i + "([^`]|$)").test(r); ) i += "`";
  for (/[^ \r\n]/.test(r) && (/^[ \r\n]/.test(r) && /[ \r\n]$/.test(r) || /^`|`$/.test(r)) && (r = " " + r + " "); ++l < n.unsafe.length; ) {
    const o = n.unsafe[l], a = n.compilePattern(o);
    let u;
    if (o.atBreak)
      for (; u = a.exec(r); ) {
        let s = u.index;
        r.charCodeAt(s) === 10 && r.charCodeAt(s - 1) === 13 && s--, r = r.slice(0, s) + " " + r.slice(u.index + 1);
      }
  }
  return i + r + i;
}
function xc() {
  return "`";
}
function ri(e, t) {
  const n = Gt(e);
  return !!(!t.options.resourceLink && e.url && !e.title && e.children && e.children.length === 1 && e.children[0].type === "text" && (n === e.url || "mailto:" + n === e.url) && /^[a-z][a-z+.-]+:/i.test(e.url) && !/[\0- <>\u007F]/.test(e.url));
}
ii.peek = kc;
function ii(e, t, n, r) {
  const i = Zt(n), l = i === '"' ? "Quote" : "Apostrophe", o = n.createTracker(r);
  let a, u;
  if (ri(e, n)) {
    const f = n.stack;
    n.stack = [], a = n.enter("autolink");
    let c = o.move("<");
    return c += o.move(n.containerPhrasing(e, {
      before: c,
      after: ">",
      ...o.current()
    })), c += o.move(">"), a(), n.stack = f, c;
  }
  a = n.enter("link"), u = n.enter("label");
  let s = o.move("[");
  return s += o.move(n.containerPhrasing(e, {
    before: s,
    after: "](",
    ...o.current()
  })), s += o.move("]("), u(), !e.url && e.title || /[\0- \u007F]/.test(e.url) ? (u = n.enter("destinationLiteral"), s += o.move("<"), s += o.move(n.safe(e.url, {
    before: s,
    after: ">",
    ...o.current()
  })), s += o.move(">")) : (u = n.enter("destinationRaw"), s += o.move(n.safe(e.url, {
    before: s,
    after: e.title ? " " : ")",
    ...o.current()
  }))), u(), e.title && (u = n.enter(`title${l}`), s += o.move(" " + i), s += o.move(n.safe(e.title, {
    before: s,
    after: i,
    ...o.current()
  })), s += o.move(i), u()), s += o.move(")"), a(), s;
}
function kc(e, t, n) {
  return ri(e, n) ? "<" : "[";
}
li.peek = bc;
function li(e, t, n, r) {
  const i = e.referenceType, l = n.enter("linkReference");
  let o = n.enter("label");
  const a = n.createTracker(r);
  let u = a.move("[");
  const s = n.containerPhrasing(e, {
    before: u,
    after: "]",
    ...a.current()
  });
  u += a.move(s + "]["), o();
  const f = n.stack;
  n.stack = [], o = n.enter("reference");
  const c = n.safe(n.associationId(e), {
    before: u,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = f, l(), i === "full" || !s || s !== c ? u += a.move(c + "]") : i === "shortcut" ? u = u.slice(0, -1) : u += a.move("]"), u;
}
function bc() {
  return "[";
}
function en(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-") throw new Error("Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`");
  return t;
}
function wc(e) {
  const t = en(e), n = e.options.bulletOther;
  if (!n) return t === "*" ? "-" : "*";
  if (n !== "*" && n !== "+" && n !== "-") throw new Error("Cannot serialize items with `" + n + "` for `options.bulletOther`, expected `*`, `+`, or `-`");
  if (n === t) throw new Error("Expected `bullet` (`" + t + "`) and `bulletOther` (`" + n + "`) to be different");
  return n;
}
function vc(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")") throw new Error("Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`");
  return t;
}
function oi(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_") throw new Error("Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`");
  return t;
}
function Sc(e, t, n, r) {
  const i = n.enter("list"), l = n.bulletCurrent;
  let o = e.ordered ? vc(n) : en(n);
  const a = e.ordered ? o === "." ? ")" : "." : wc(n);
  let u = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const f = e.children ? e.children[0] : void 0;
    if ((o === "*" || o === "-") && f && (!f.children || !f.children[0]) && n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (u = !0), oi(n) === o && f) {
      let c = -1;
      for (; ++c < e.children.length; ) {
        const p = e.children[c];
        if (p && p.type === "listItem" && p.children && p.children[0] && p.children[0].type === "thematicBreak") {
          u = !0;
          break;
        }
      }
    }
  }
  u && (o = a), n.bulletCurrent = o;
  const s = n.containerFlow(e, r);
  return n.bulletLastUsed = o, n.bulletCurrent = l, i(), s;
}
function Cc(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed") throw new Error("Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`");
  return t;
}
function Ec(e, t, n, r) {
  const i = Cc(n);
  let l = n.bulletCurrent || en(n);
  t && t.type === "list" && t.ordered && (l = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + l);
  let o = l.length + 1;
  (i === "tab" || i === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (o = Math.ceil(o / 4) * 4);
  const a = n.createTracker(r);
  a.move(l + " ".repeat(o - l.length)), a.shift(o);
  const u = n.enter("listItem"), s = n.indentLines(n.containerFlow(e, a.current()), f);
  return u(), s;
  function f(c, p, h) {
    return p ? (h ? "" : " ".repeat(o)) + c : (h ? l : l + " ".repeat(o - l.length)) + c;
  }
}
function Ic(e, t, n, r) {
  const i = n.enter("paragraph"), l = n.enter("phrasing"), o = n.containerPhrasing(e, r);
  return l(), i(), o;
}
var Ac = Ze([
  "break",
  "delete",
  "emphasis",
  "footnote",
  "footnoteReference",
  "image",
  "imageReference",
  "inlineCode",
  "inlineMath",
  "link",
  "linkReference",
  "mdxJsxTextElement",
  "mdxTextExpression",
  "strong",
  "text",
  "textDirective"
]);
function Tc(e, t, n, r) {
  return (e.children.some(function(i) {
    return Ac(i);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, r);
}
function Fc(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_") throw new Error("Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`");
  return t;
}
ai.peek = Pc;
function ai(e, t, n, r) {
  const i = Fc(n), l = n.enter("strong"), o = n.createTracker(r), a = o.move(i + i);
  let u = o.move(n.containerPhrasing(e, {
    after: i,
    before: a,
    ...o.current()
  }));
  const s = u.charCodeAt(0), f = ut(r.before.charCodeAt(r.before.length - 1), s, i);
  f.inside && (u = Xe(s) + u.slice(1));
  const c = u.charCodeAt(u.length - 1), p = ut(r.after.charCodeAt(0), c, i);
  p.inside && (u = u.slice(0, -1) + Xe(c));
  const h = o.move(i + i);
  return l(), n.attentionEncodeSurroundingInfo = {
    after: p.outside,
    before: f.outside
  }, a + u + h;
}
function Pc(e, t, n) {
  return n.options.strong || "*";
}
function zc(e, t, n, r) {
  return n.safe(e.value, r);
}
function Lc(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3) throw new Error("Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more");
  return t;
}
function Dc(e, t, n) {
  const r = (oi(n) + (n.options.ruleSpaces ? " " : "")).repeat(Lc(n));
  return n.options.ruleSpaces ? r.slice(0, -1) : r;
}
var ui = {
  blockquote: rc,
  break: er,
  code: uc,
  definition: cc,
  emphasis: Jr,
  hardBreak: er,
  heading: mc,
  html: Zr,
  image: ei,
  imageReference: ti,
  inlineCode: ni,
  link: ii,
  linkReference: li,
  list: Sc,
  listItem: Ec,
  paragraph: Ic,
  root: Tc,
  strong: ai,
  text: zc,
  thematicBreak: Dc
};
function Mc() {
  return {
    enter: {
      table: Nc,
      tableData: tr,
      tableHeader: tr,
      tableRow: Oc
    },
    exit: {
      codeText: Rc,
      table: _c,
      tableData: Ft,
      tableHeader: Ft,
      tableRow: Ft
    }
  };
}
function Nc(e) {
  const t = e._align;
  this.enter({
    type: "table",
    align: t.map(function(n) {
      return n === "none" ? null : n;
    }),
    children: []
  }, e), this.data.inTable = !0;
}
function _c(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Oc(e) {
  this.enter({
    type: "tableRow",
    children: []
  }, e);
}
function Ft(e) {
  this.exit(e);
}
function tr(e) {
  this.enter({
    type: "tableCell",
    children: []
  }, e);
}
function Rc(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Bc));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Bc(e, t) {
  return t === "|" ? t : e;
}
function jc(e) {
  const t = e || {}, n = t.tableCellPadding, r = t.tablePipeAlign, i = t.stringLength, l = n ? " " : "|";
  return {
    unsafe: [
      {
        character: "\r",
        inConstruct: "tableCell"
      },
      {
        character: `
`,
        inConstruct: "tableCell"
      },
      {
        atBreak: !0,
        character: "|",
        after: "[	 :-]"
      },
      {
        character: "|",
        inConstruct: "tableCell"
      },
      {
        atBreak: !0,
        character: ":",
        after: "-"
      },
      {
        atBreak: !0,
        character: "-",
        after: "[:|-]"
      }
    ],
    handlers: {
      inlineCode: p,
      table: o,
      tableCell: u,
      tableRow: a
    }
  };
  function o(h, d, v, C) {
    return s(f(h, v, C), h.align);
  }
  function a(h, d, v, C) {
    const y = s([c(h, v, C)]);
    return y.slice(0, y.indexOf(`
`));
  }
  function u(h, d, v, C) {
    const y = v.enter("tableCell"), x = v.enter("phrasing"), E = v.containerPhrasing(h, {
      ...C,
      before: l,
      after: l
    });
    return x(), y(), E;
  }
  function s(h, d) {
    return tc(h, {
      align: d,
      alignDelimiters: r,
      padding: n,
      stringLength: i
    });
  }
  function f(h, d, v) {
    const C = h.children;
    let y = -1;
    const x = [], E = d.enter("table");
    for (; ++y < C.length; ) x[y] = c(C[y], d, v);
    return E(), x;
  }
  function c(h, d, v) {
    const C = h.children;
    let y = -1;
    const x = [], E = d.enter("tableRow");
    for (; ++y < C.length; ) x[y] = u(C[y], h, d, v);
    return E(), x;
  }
  function p(h, d, v) {
    let C = ui.inlineCode(h, d, v);
    return v.stack.includes("tableCell") && (C = C.replace(/\|/g, "\\$&")), C;
  }
}
function $c() {
  return { exit: {
    taskListCheckValueChecked: nr,
    taskListCheckValueUnchecked: nr,
    paragraph: qc
  } };
}
function Hc() {
  return {
    unsafe: [{
      atBreak: !0,
      character: "-",
      after: "[:|-]"
    }],
    handlers: { listItem: Uc }
  };
}
function nr(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function qc(e) {
  const t = this.stack[this.stack.length - 2];
  if (t && t.type === "listItem" && typeof t.checked == "boolean") {
    const n = this.stack[this.stack.length - 1];
    n.type;
    const r = n.children[0];
    if (r && r.type === "text") {
      const i = t.children;
      let l = -1, o;
      for (; ++l < i.length; ) {
        const a = i[l];
        if (a.type === "paragraph") {
          o = a;
          break;
        }
      }
      o === n && (r.value = r.value.slice(1), r.value.length === 0 ? n.children.shift() : n.position && r.position && typeof r.position.start.offset == "number" && (r.position.start.column++, r.position.start.offset++, n.position.start = Object.assign({}, r.position.start)));
    }
  }
  this.exit(e);
}
function Uc(e, t, n, r) {
  const i = e.children[0], l = typeof e.checked == "boolean" && i && i.type === "paragraph", o = "[" + (e.checked ? "x" : " ") + "] ", a = n.createTracker(r);
  l && a.move(o);
  let u = ui.listItem(e, t, n, {
    ...r,
    ...a.current()
  });
  return l && (u = u.replace(/^(?:[*+-]|\d+\.)([\r\n]| {1,3})/, s)), u;
  function s(f) {
    return f + o;
  }
}
function Vc() {
  return [
    Cs(),
    Vs(),
    Xs(),
    Mc(),
    $c()
  ];
}
function Wc(e) {
  return { extensions: [
    Es(),
    Ws(e),
    Qs(),
    jc(e),
    Hc()
  ] };
}
var Gc = {
  tokenize: Zc,
  partial: !0
}, si = {
  tokenize: ef,
  partial: !0
}, ci = {
  tokenize: tf,
  partial: !0
}, fi = {
  tokenize: nf,
  partial: !0
}, Yc = {
  tokenize: rf,
  partial: !0
}, hi = {
  name: "wwwAutolink",
  tokenize: Kc,
  previous: mi
}, pi = {
  name: "protocolAutolink",
  tokenize: Jc,
  previous: gi
}, ke = {
  name: "emailAutolink",
  tokenize: Qc,
  previous: di
}, me = {};
function Xc() {
  return { text: me };
}
var Ie = 48;
for (; Ie < 123; )
  me[Ie] = ke, Ie++, Ie === 58 ? Ie = 65 : Ie === 91 && (Ie = 97);
me[43] = ke;
me[45] = ke;
me[46] = ke;
me[95] = ke;
me[72] = [ke, pi];
me[104] = [ke, pi];
me[87] = [ke, hi];
me[119] = [ke, hi];
function Qc(e, t, n) {
  const r = this;
  let i, l;
  return o;
  function o(c) {
    return !jt(c) || !di.call(r, r.previous) || tn(r.events) ? n(c) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(c));
  }
  function a(c) {
    return jt(c) ? (e.consume(c), a) : c === 64 ? (e.consume(c), u) : n(c);
  }
  function u(c) {
    return c === 46 ? e.check(Yc, f, s)(c) : c === 45 || c === 95 || ee(c) ? (l = !0, e.consume(c), u) : f(c);
  }
  function s(c) {
    return e.consume(c), i = !0, u;
  }
  function f(c) {
    return l && i && ne(r.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(c)) : n(c);
  }
}
function Kc(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return o !== 87 && o !== 119 || !mi.call(r, r.previous) || tn(r.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Gc, e.attempt(si, e.attempt(ci, l), n), n)(o));
  }
  function l(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function Jc(e, t, n) {
  const r = this;
  let i = "", l = !1;
  return o;
  function o(c) {
    return (c === 72 || c === 104) && gi.call(r, r.previous) && !tn(r.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), i += String.fromCodePoint(c), e.consume(c), a) : n(c);
  }
  function a(c) {
    if (ne(c) && i.length < 5)
      return i += String.fromCodePoint(c), e.consume(c), a;
    if (c === 58) {
      const p = i.toLowerCase();
      if (p === "http" || p === "https")
        return e.consume(c), u;
    }
    return n(c);
  }
  function u(c) {
    return c === 47 ? (e.consume(c), l ? s : (l = !0, u)) : n(c);
  }
  function s(c) {
    return c === null || ot(c) || U(c) || Ae(c) || ft(c) ? n(c) : e.attempt(si, e.attempt(ci, f), n)(c);
  }
  function f(c) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(c);
  }
}
function Zc(e, t, n) {
  let r = 0;
  return i;
  function i(o) {
    return (o === 87 || o === 119) && r < 3 ? (r++, e.consume(o), i) : o === 46 && r === 3 ? (e.consume(o), l) : n(o);
  }
  function l(o) {
    return o === null ? n(o) : t(o);
  }
}
function ef(e, t, n) {
  let r, i, l;
  return o;
  function o(s) {
    return s === 46 || s === 95 ? e.check(fi, u, a)(s) : s === null || U(s) || Ae(s) || s !== 45 && ft(s) ? u(s) : (l = !0, e.consume(s), o);
  }
  function a(s) {
    return s === 95 ? r = !0 : (i = r, r = void 0), e.consume(s), o;
  }
  function u(s) {
    return i || r || !l ? n(s) : t(s);
  }
}
function tf(e, t) {
  let n = 0, r = 0;
  return i;
  function i(o) {
    return o === 40 ? (n++, e.consume(o), i) : o === 41 && r < n ? l(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(fi, t, l)(o) : o === null || U(o) || Ae(o) ? t(o) : (e.consume(o), i);
  }
  function l(o) {
    return o === 41 && r++, e.consume(o), i;
  }
}
function nf(e, t, n) {
  return r;
  function r(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), r) : a === 38 ? (e.consume(a), l) : a === 93 ? (e.consume(a), i) : a === 60 || a === null || U(a) || Ae(a) ? t(a) : n(a);
  }
  function i(a) {
    return a === null || a === 40 || a === 91 || U(a) || Ae(a) ? t(a) : r(a);
  }
  function l(a) {
    return ne(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), r) : ne(a) ? (e.consume(a), o) : n(a);
  }
}
function rf(e, t, n) {
  return r;
  function r(l) {
    return e.consume(l), i;
  }
  function i(l) {
    return ee(l) ? n(l) : t(l);
  }
}
function mi(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || U(e);
}
function gi(e) {
  return !ne(e);
}
function di(e) {
  return !(e === 47 || jt(e));
}
function jt(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ee(e);
}
function tn(e) {
  let t = e.length, n = !1;
  for (; t--; ) {
    const r = e[t][1];
    if ((r.type === "labelLink" || r.type === "labelImage") && !r._balanced) {
      n = !0;
      break;
    }
    if (r._gfmAutolinkLiteralWalkedInto) {
      n = !1;
      break;
    }
  }
  return e.length > 0 && !n && (e[e.length - 1][1]._gfmAutolinkLiteralWalkedInto = !0), n;
}
var lf = {
  tokenize: pf,
  partial: !0
};
function of() {
  return {
    document: { 91: {
      name: "gfmFootnoteDefinition",
      tokenize: cf,
      continuation: { tokenize: ff },
      exit: hf
    } },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: sf
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: af,
        resolveTo: uf
      }
    }
  };
}
function af(e, t, n) {
  const r = this;
  let i = r.events.length;
  const l = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []);
  let o;
  for (; i--; ) {
    const u = r.events[i][1];
    if (u.type === "labelImage") {
      o = u;
      break;
    }
    if (u.type === "gfmFootnoteCall" || u.type === "labelLink" || u.type === "label" || u.type === "image" || u.type === "link") break;
  }
  return a;
  function a(u) {
    if (!o || !o._balanced) return n(u);
    const s = he(r.sliceSerialize({
      start: o.end,
      end: r.now()
    }));
    return s.codePointAt(0) !== 94 || !l.includes(s.slice(1)) ? n(u) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(u), e.exit("gfmFootnoteCallLabelMarker"), t(u));
  }
}
function uf(e, t) {
  let n = e.length;
  for (; n--; ) if (e[n][1].type === "labelImage" && e[n][0] === "enter") {
    e[n][1];
    break;
  }
  e[n + 1][1].type = "data", e[n + 3][1].type = "gfmFootnoteCallLabelMarker";
  const r = {
    type: "gfmFootnoteCall",
    start: Object.assign({}, e[n + 3][1].start),
    end: Object.assign({}, e[e.length - 1][1].end)
  }, i = {
    type: "gfmFootnoteCallMarker",
    start: Object.assign({}, e[n + 3][1].end),
    end: Object.assign({}, e[n + 3][1].end)
  };
  i.end.column++, i.end.offset++, i.end._bufferIndex++;
  const l = {
    type: "gfmFootnoteCallString",
    start: Object.assign({}, i.end),
    end: Object.assign({}, e[e.length - 1][1].start)
  }, o = {
    type: "chunkString",
    contentType: "string",
    start: Object.assign({}, l.start),
    end: Object.assign({}, l.end)
  }, a = [
    e[n + 1],
    e[n + 2],
    [
      "enter",
      r,
      t
    ],
    e[n + 3],
    e[n + 4],
    [
      "enter",
      i,
      t
    ],
    [
      "exit",
      i,
      t
    ],
    [
      "enter",
      l,
      t
    ],
    [
      "enter",
      o,
      t
    ],
    [
      "exit",
      o,
      t
    ],
    [
      "exit",
      l,
      t
    ],
    e[e.length - 2],
    e[e.length - 1],
    [
      "exit",
      r,
      t
    ]
  ];
  return e.splice(n, e.length - n + 1, ...a), e;
}
function sf(e, t, n) {
  const r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []);
  let l = 0, o;
  return a;
  function a(c) {
    return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(c), e.exit("gfmFootnoteCallLabelMarker"), u;
  }
  function u(c) {
    return c !== 94 ? n(c) : (e.enter("gfmFootnoteCallMarker"), e.consume(c), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", s);
  }
  function s(c) {
    if (l > 999 || c === 93 && !o || c === null || c === 91 || U(c)) return n(c);
    if (c === 93) {
      e.exit("chunkString");
      const p = e.exit("gfmFootnoteCallString");
      return i.includes(he(r.sliceSerialize(p))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(c), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(c);
    }
    return U(c) || (o = !0), l++, e.consume(c), c === 92 ? f : s;
  }
  function f(c) {
    return c === 91 || c === 92 || c === 93 ? (e.consume(c), l++, s) : s(c);
  }
}
function cf(e, t, n) {
  const r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []);
  let l, o = 0, a;
  return u;
  function u(d) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(d), e.exit("gfmFootnoteDefinitionLabelMarker"), s;
  }
  function s(d) {
    return d === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(d), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", f) : n(d);
  }
  function f(d) {
    if (o > 999 || d === 93 && !a || d === null || d === 91 || U(d)) return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const v = e.exit("gfmFootnoteDefinitionLabelString");
      return l = he(r.sliceSerialize(v)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(d), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), p;
    }
    return U(d) || (a = !0), o++, e.consume(d), d === 92 ? c : f;
  }
  function c(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, f) : f(d);
  }
  function p(d) {
    return d === 58 ? (e.enter("definitionMarker"), e.consume(d), e.exit("definitionMarker"), i.includes(l) || i.push(l), B(e, h, "gfmFootnoteDefinitionWhitespace")) : n(d);
  }
  function h(d) {
    return t(d);
  }
}
function ff(e, t, n) {
  return e.check(Je, t, e.attempt(lf, t, n));
}
function hf(e) {
  e.exit("gfmFootnoteDefinition");
}
function pf(e, t, n) {
  const r = this;
  return B(e, i, "gfmFootnoteDefinitionIndent", 5);
  function i(l) {
    const o = r.events[r.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(l) : n(l);
  }
}
function mf(e) {
  let t = (e || {}).singleTilde;
  const n = {
    name: "strikethrough",
    tokenize: i,
    resolveAll: r
  };
  return t == null && (t = !0), {
    text: { 126: n },
    insideSpan: { null: [n] },
    attentionMarkers: { null: [126] }
  };
  function r(l, o) {
    let a = -1;
    for (; ++a < l.length; ) if (l[a][0] === "enter" && l[a][1].type === "strikethroughSequenceTemporary" && l[a][1]._close) {
      let u = a;
      for (; u--; ) if (l[u][0] === "exit" && l[u][1].type === "strikethroughSequenceTemporary" && l[u][1]._open && l[a][1].end.offset - l[a][1].start.offset === l[u][1].end.offset - l[u][1].start.offset) {
        l[a][1].type = "strikethroughSequence", l[u][1].type = "strikethroughSequence";
        const s = {
          type: "strikethrough",
          start: Object.assign({}, l[u][1].start),
          end: Object.assign({}, l[a][1].end)
        }, f = {
          type: "strikethroughText",
          start: Object.assign({}, l[u][1].end),
          end: Object.assign({}, l[a][1].start)
        }, c = [
          [
            "enter",
            s,
            o
          ],
          [
            "enter",
            l[u][1],
            o
          ],
          [
            "exit",
            l[u][1],
            o
          ],
          [
            "enter",
            f,
            o
          ]
        ], p = o.parser.constructs.insideSpan.null;
        p && ue(c, c.length, 0, ht(p, l.slice(u + 1, a), o)), ue(c, c.length, 0, [
          [
            "exit",
            f,
            o
          ],
          [
            "enter",
            l[a][1],
            o
          ],
          [
            "exit",
            l[a][1],
            o
          ],
          [
            "exit",
            s,
            o
          ]
        ]), ue(l, u - 1, a - u + 3, c), a = u + c.length - 2;
        break;
      }
    }
    for (a = -1; ++a < l.length; ) l[a][1].type === "strikethroughSequenceTemporary" && (l[a][1].type = "data");
    return l;
  }
  function i(l, o, a) {
    const u = this.previous, s = this.events;
    let f = 0;
    return c;
    function c(h) {
      return u === 126 && s[s.length - 1][1].type !== "characterEscape" ? a(h) : (l.enter("strikethroughSequenceTemporary"), p(h));
    }
    function p(h) {
      const d = Oe(u);
      if (h === 126)
        return f > 1 ? a(h) : (l.consume(h), f++, p);
      if (f < 2 && !t) return a(h);
      const v = l.exit("strikethroughSequenceTemporary"), C = Oe(h);
      return v._open = !C || C === 2 && !!d, v._close = !d || d === 2 && !!C, o(h);
    }
  }
}
var gf = class {
  constructor() {
    this.map = [];
  }
  add(e, t, n) {
    df(this, e, t, n);
  }
  consume(e) {
    if (this.map.sort(function(i, l) {
      return i[0] - l[0];
    }), this.map.length === 0) return;
    let t = this.map.length;
    const n = [];
    for (; t > 0; )
      t -= 1, n.push(e.slice(this.map[t][0] + this.map[t][1]), this.map[t][2]), e.length = this.map[t][0];
    n.push(e.slice()), e.length = 0;
    let r = n.pop();
    for (; r; ) {
      for (const i of r) e.push(i);
      r = n.pop();
    }
    this.map.length = 0;
  }
};
function df(e, t, n, r) {
  let i = 0;
  if (!(n === 0 && r.length === 0)) {
    for (; i < e.map.length; ) {
      if (e.map[i][0] === t) {
        e.map[i][1] += n, e.map[i][2].push(...r);
        return;
      }
      i += 1;
    }
    e.map.push([
      t,
      n,
      r
    ]);
  }
}
function yf(e, t) {
  let n = !1;
  const r = [];
  for (; t < e.length; ) {
    const i = e[t];
    if (n) {
      if (i[0] === "enter")
        i[1].type === "tableContent" && r.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
      else if (i[1].type === "tableContent") {
        if (e[t - 1][1].type === "tableDelimiterMarker") {
          const l = r.length - 1;
          r[l] = r[l] === "left" ? "center" : "right";
        }
      } else if (i[1].type === "tableDelimiterRow") break;
    } else i[0] === "enter" && i[1].type === "tableDelimiterRow" && (n = !0);
    t += 1;
  }
  return r;
}
function xf() {
  return { flow: { null: {
    name: "table",
    tokenize: kf,
    resolveAll: bf
  } } };
}
function kf(e, t, n) {
  const r = this;
  let i = 0, l = 0, o;
  return a;
  function a(k) {
    let T = r.events.length - 1;
    for (; T > -1; ) {
      const W = r.events[T][1].type;
      if (W === "lineEnding" || W === "linePrefix") T--;
      else break;
    }
    const F = T > -1 ? r.events[T][1].type : null, q = F === "tableHead" || F === "tableRow" ? w : u;
    return q === w && r.parser.lazy[r.now().line] ? n(k) : q(k);
  }
  function u(k) {
    return e.enter("tableHead"), e.enter("tableRow"), s(k);
  }
  function s(k) {
    return k === 124 || (o = !0, l += 1), f(k);
  }
  function f(k) {
    return k === null ? n(k) : A(k) ? l > 1 ? (l = 0, r.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), h) : n(k) : j(k) ? B(e, f, "whitespace")(k) : (l += 1, o && (o = !1, i += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), o = !0, f) : (e.enter("data"), c(k)));
  }
  function c(k) {
    return k === null || k === 124 || U(k) ? (e.exit("data"), f(k)) : (e.consume(k), k === 92 ? p : c);
  }
  function p(k) {
    return k === 92 || k === 124 ? (e.consume(k), c) : c(k);
  }
  function h(k) {
    return r.interrupt = !1, r.parser.lazy[r.now().line] ? n(k) : (e.enter("tableDelimiterRow"), o = !1, j(k) ? B(e, d, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : d(k));
  }
  function d(k) {
    return k === 45 || k === 58 ? C(k) : k === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), v) : L(k);
  }
  function v(k) {
    return j(k) ? B(e, C, "whitespace")(k) : C(k);
  }
  function C(k) {
    return k === 58 ? (l += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), y) : k === 45 ? (l += 1, y(k)) : k === null || A(k) ? P(k) : L(k);
  }
  function y(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), x(k)) : L(k);
  }
  function x(k) {
    return k === 45 ? (e.consume(k), x) : k === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), E) : (e.exit("tableDelimiterFiller"), E(k));
  }
  function E(k) {
    return j(k) ? B(e, P, "whitespace")(k) : P(k);
  }
  function P(k) {
    return k === 124 ? d(k) : k === null || A(k) ? !o || i !== l ? L(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : L(k);
  }
  function L(k) {
    return n(k);
  }
  function w(k) {
    return e.enter("tableRow"), R(k);
  }
  function R(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), R) : k === null || A(k) ? (e.exit("tableRow"), t(k)) : j(k) ? B(e, R, "whitespace")(k) : (e.enter("data"), H(k));
  }
  function H(k) {
    return k === null || k === 124 || U(k) ? (e.exit("data"), R(k)) : (e.consume(k), k === 92 ? D : H);
  }
  function D(k) {
    return k === 92 || k === 124 ? (e.consume(k), H) : H(k);
  }
}
function bf(e, t) {
  let n = -1, r = !0, i = 0, l = [
    0,
    0,
    0,
    0
  ], o = [
    0,
    0,
    0,
    0
  ], a = !1, u = 0, s, f, c;
  const p = new gf();
  for (; ++n < e.length; ) {
    const h = e[n], d = h[1];
    h[0] === "enter" ? d.type === "tableHead" ? (a = !1, u !== 0 && (rr(p, t, u, s, f), f = void 0, u = 0), s = {
      type: "table",
      start: Object.assign({}, d.start),
      end: Object.assign({}, d.end)
    }, p.add(n, 0, [[
      "enter",
      s,
      t
    ]])) : d.type === "tableRow" || d.type === "tableDelimiterRow" ? (r = !0, c = void 0, l = [
      0,
      0,
      0,
      0
    ], o = [
      0,
      n + 1,
      0,
      0
    ], a && (a = !1, f = {
      type: "tableBody",
      start: Object.assign({}, d.start),
      end: Object.assign({}, d.end)
    }, p.add(n, 0, [[
      "enter",
      f,
      t
    ]])), i = d.type === "tableDelimiterRow" ? 2 : f ? 3 : 1) : i && (d.type === "data" || d.type === "tableDelimiterMarker" || d.type === "tableDelimiterFiller") ? (r = !1, o[2] === 0 && (l[1] !== 0 && (o[0] = o[1], c = it(p, t, l, i, void 0, c), l = [
      0,
      0,
      0,
      0
    ]), o[2] = n)) : d.type === "tableCellDivider" && (r ? r = !1 : (l[1] !== 0 && (o[0] = o[1], c = it(p, t, l, i, void 0, c)), l = o, o = [
      l[1],
      n,
      0,
      0
    ])) : d.type === "tableHead" ? (a = !0, u = n) : d.type === "tableRow" || d.type === "tableDelimiterRow" ? (u = n, l[1] !== 0 ? (o[0] = o[1], c = it(p, t, l, i, n, c)) : o[1] !== 0 && (c = it(p, t, o, i, n, c)), i = 0) : i && (d.type === "data" || d.type === "tableDelimiterMarker" || d.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (u !== 0 && rr(p, t, u, s, f), p.consume(t.events), n = -1; ++n < t.events.length; ) {
    const h = t.events[n];
    h[0] === "enter" && h[1].type === "table" && (h[1]._align = yf(t.events, n));
  }
  return e;
}
function it(e, t, n, r, i, l) {
  const o = r === 1 ? "tableHeader" : r === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (l.end = Object.assign({}, Ne(t.events, n[0])), e.add(n[0], 0, [[
    "exit",
    l,
    t
  ]]));
  const u = Ne(t.events, n[1]);
  if (l = {
    type: o,
    start: Object.assign({}, u),
    end: Object.assign({}, u)
  }, e.add(n[1], 0, [[
    "enter",
    l,
    t
  ]]), n[2] !== 0) {
    const s = Ne(t.events, n[2]), f = Ne(t.events, n[3]), c = {
      type: a,
      start: Object.assign({}, s),
      end: Object.assign({}, f)
    };
    if (e.add(n[2], 0, [[
      "enter",
      c,
      t
    ]]), r !== 2) {
      const p = t.events[n[2]], h = t.events[n[3]];
      if (p[1].end = Object.assign({}, h[1].end), p[1].type = "chunkText", p[1].contentType = "text", n[3] > n[2] + 1) {
        const d = n[2] + 1, v = n[3] - n[2] - 1;
        e.add(d, v, []);
      }
    }
    e.add(n[3] + 1, 0, [[
      "exit",
      c,
      t
    ]]);
  }
  return i !== void 0 && (l.end = Object.assign({}, Ne(t.events, i)), e.add(i, 0, [[
    "exit",
    l,
    t
  ]]), l = void 0), l;
}
function rr(e, t, n, r, i) {
  const l = [], o = Ne(t.events, n);
  i && (i.end = Object.assign({}, o), l.push([
    "exit",
    i,
    t
  ])), r.end = Object.assign({}, o), l.push([
    "exit",
    r,
    t
  ]), e.add(n + 1, 0, l);
}
function Ne(e, t) {
  const n = e[t], r = n[0] === "enter" ? "start" : "end";
  return n[1][r];
}
var wf = {
  name: "tasklistCheck",
  tokenize: Sf
};
function vf() {
  return { text: { 91: wf } };
}
function Sf(e, t, n) {
  const r = this;
  return i;
  function i(u) {
    return r.previous !== null || !r._gfmTasklistFirstContentOfListItem ? n(u) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(u), e.exit("taskListCheckMarker"), l);
  }
  function l(u) {
    return U(u) ? (e.enter("taskListCheckValueUnchecked"), e.consume(u), e.exit("taskListCheckValueUnchecked"), o) : u === 88 || u === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(u), e.exit("taskListCheckValueChecked"), o) : n(u);
  }
  function o(u) {
    return u === 93 ? (e.enter("taskListCheckMarker"), e.consume(u), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(u);
  }
  function a(u) {
    return A(u) ? t(u) : j(u) ? e.check({ tokenize: Cf }, t, n)(u) : n(u);
  }
}
function Cf(e, t, n) {
  return B(e, r, "whitespace");
  function r(i) {
    return i === null ? n(i) : t(i);
  }
}
function Ef(e) {
  return vr([
    Xc(),
    of(),
    mf(e),
    xf(),
    vf()
  ]);
}
var If = {};
function Af(e) {
  const t = this, n = e || If, r = t.data(), i = r.micromarkExtensions || (r.micromarkExtensions = []), l = r.fromMarkdownExtensions || (r.fromMarkdownExtensions = []), o = r.toMarkdownExtensions || (r.toMarkdownExtensions = []);
  i.push(Ef(n)), l.push(Vc()), o.push(Wc(n));
}
function Tf() {
  return {
    enter: {
      mathFlow: e,
      mathFlowFenceMeta: t,
      mathText: l
    },
    exit: {
      mathFlow: i,
      mathFlowFence: r,
      mathFlowFenceMeta: n,
      mathFlowValue: a,
      mathText: o,
      mathTextData: a
    }
  };
  function e(u) {
    this.enter({
      type: "math",
      meta: null,
      value: "",
      data: {
        hName: "pre",
        hChildren: [{
          type: "element",
          tagName: "code",
          properties: { className: ["language-math", "math-display"] },
          children: []
        }]
      }
    }, u);
  }
  function t() {
    this.buffer();
  }
  function n() {
    const u = this.resume(), s = this.stack[this.stack.length - 1];
    s.type, s.meta = u;
  }
  function r() {
    this.data.mathFlowInside || (this.buffer(), this.data.mathFlowInside = !0);
  }
  function i(u) {
    const s = this.resume().replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), f = this.stack[this.stack.length - 1];
    f.type, this.exit(u), f.value = s;
    const c = f.data.hChildren[0];
    c.type, c.tagName, c.children.push({
      type: "text",
      value: s
    }), this.data.mathFlowInside = void 0;
  }
  function l(u) {
    this.enter({
      type: "inlineMath",
      value: "",
      data: {
        hName: "code",
        hProperties: { className: ["language-math", "math-inline"] },
        hChildren: []
      }
    }, u), this.buffer();
  }
  function o(u) {
    const s = this.resume(), f = this.stack[this.stack.length - 1];
    f.type, this.exit(u), f.value = s, f.data.hChildren.push({
      type: "text",
      value: s
    });
  }
  function a(u) {
    this.config.enter.data.call(this, u), this.config.exit.data.call(this, u);
  }
}
function Ff(e) {
  let t = (e || {}).singleDollarTextMath;
  return t == null && (t = !0), r.peek = i, {
    unsafe: [
      {
        character: "\r",
        inConstruct: "mathFlowMeta"
      },
      {
        character: `
`,
        inConstruct: "mathFlowMeta"
      },
      {
        character: "$",
        after: t ? void 0 : "\\$",
        inConstruct: "phrasing"
      },
      {
        character: "$",
        inConstruct: "mathFlowMeta"
      },
      {
        atBreak: !0,
        character: "$",
        after: "\\$"
      }
    ],
    handlers: {
      math: n,
      inlineMath: r
    }
  };
  function n(l, o, a, u) {
    const s = l.value || "", f = a.createTracker(u), c = "$".repeat(Math.max(Kr(s, "$") + 1, 2)), p = a.enter("mathFlow");
    let h = f.move(c);
    if (l.meta) {
      const d = a.enter("mathFlowMeta");
      h += f.move(a.safe(l.meta, {
        after: `
`,
        before: h,
        encode: ["$"],
        ...f.current()
      })), d();
    }
    return h += f.move(`
`), s && (h += f.move(s + `
`)), h += f.move(c), p(), h;
  }
  function r(l, o, a) {
    let u = l.value || "", s = 1;
    for (t || s++; new RegExp("(^|[^$])" + "\\$".repeat(s) + "([^$]|$)").test(u); ) s++;
    const f = "$".repeat(s);
    /[^ \r\n]/.test(u) && (/^[ \r\n]/.test(u) && /[ \r\n]$/.test(u) || /^\$|\$$/.test(u)) && (u = " " + u + " ");
    let c = -1;
    for (; ++c < a.unsafe.length; ) {
      const p = a.unsafe[c];
      if (!p.atBreak) continue;
      const h = a.compilePattern(p);
      let d;
      for (; d = h.exec(u); ) {
        let v = d.index;
        u.codePointAt(v) === 10 && u.codePointAt(v - 1) === 13 && v--, u = u.slice(0, v) + " " + u.slice(d.index + 1);
      }
    }
    return f + u + f;
  }
  function i() {
    return "$";
  }
}
var Pf = {
  tokenize: zf,
  concrete: !0,
  name: "mathFlow"
}, ir = {
  tokenize: Lf,
  partial: !0
};
function zf(e, t, n) {
  const r = this, i = r.events[r.events.length - 1], l = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0;
  let o = 0;
  return a;
  function a(x) {
    return e.enter("mathFlow"), e.enter("mathFlowFence"), e.enter("mathFlowFenceSequence"), u(x);
  }
  function u(x) {
    return x === 36 ? (e.consume(x), o++, u) : o < 2 ? n(x) : (e.exit("mathFlowFenceSequence"), B(e, s, "whitespace")(x));
  }
  function s(x) {
    return x === null || A(x) ? c(x) : (e.enter("mathFlowFenceMeta"), e.enter("chunkString", { contentType: "string" }), f(x));
  }
  function f(x) {
    return x === null || A(x) ? (e.exit("chunkString"), e.exit("mathFlowFenceMeta"), c(x)) : x === 36 ? n(x) : (e.consume(x), f);
  }
  function c(x) {
    return e.exit("mathFlowFence"), r.interrupt ? t(x) : e.attempt(ir, p, C)(x);
  }
  function p(x) {
    return e.attempt({
      tokenize: y,
      partial: !0
    }, C, h)(x);
  }
  function h(x) {
    return (l ? B(e, d, "linePrefix", l + 1) : d)(x);
  }
  function d(x) {
    return x === null ? C(x) : A(x) ? e.attempt(ir, p, C)(x) : (e.enter("mathFlowValue"), v(x));
  }
  function v(x) {
    return x === null || A(x) ? (e.exit("mathFlowValue"), d(x)) : (e.consume(x), v);
  }
  function C(x) {
    return e.exit("mathFlow"), t(x);
  }
  function y(x, E, P) {
    let L = 0;
    return B(x, w, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
    function w(D) {
      return x.enter("mathFlowFence"), x.enter("mathFlowFenceSequence"), R(D);
    }
    function R(D) {
      return D === 36 ? (L++, x.consume(D), R) : L < o ? P(D) : (x.exit("mathFlowFenceSequence"), B(x, H, "whitespace")(D));
    }
    function H(D) {
      return D === null || A(D) ? (x.exit("mathFlowFence"), E(D)) : P(D);
    }
  }
}
function Lf(e, t, n) {
  const r = this;
  return i;
  function i(o) {
    return o === null ? t(o) : (e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), l);
  }
  function l(o) {
    return r.parser.lazy[r.now().line] ? n(o) : t(o);
  }
}
function Df(e) {
  let t = (e || {}).singleDollarTextMath;
  return t == null && (t = !0), {
    tokenize: n,
    resolve: Mf,
    previous: Nf,
    name: "mathText"
  };
  function n(r, i, l) {
    let o = 0, a, u;
    return s;
    function s(d) {
      return r.enter("mathText"), r.enter("mathTextSequence"), f(d);
    }
    function f(d) {
      return d === 36 ? (r.consume(d), o++, f) : o < 2 && !t ? l(d) : (r.exit("mathTextSequence"), c(d));
    }
    function c(d) {
      return d === null ? l(d) : d === 36 ? (u = r.enter("mathTextSequence"), a = 0, h(d)) : d === 32 ? (r.enter("space"), r.consume(d), r.exit("space"), c) : A(d) ? (r.enter("lineEnding"), r.consume(d), r.exit("lineEnding"), c) : (r.enter("mathTextData"), p(d));
    }
    function p(d) {
      return d === null || d === 32 || d === 36 || A(d) ? (r.exit("mathTextData"), c(d)) : (r.consume(d), p);
    }
    function h(d) {
      return d === 36 ? (r.consume(d), a++, h) : a === o ? (r.exit("mathTextSequence"), r.exit("mathText"), i(d)) : (u.type = "mathTextData", p(d));
    }
  }
}
function Mf(e) {
  let t = e.length - 4, n = 3, r, i;
  if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
    for (r = n; ++r < t; ) if (e[r][1].type === "mathTextData") {
      e[t][1].type = "mathTextPadding", e[n][1].type = "mathTextPadding", n += 2, t -= 2;
      break;
    }
  }
  for (r = n - 1, t++; ++r <= t; ) i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "mathTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
  return e;
}
function Nf(e) {
  return e !== 36 || this.events[this.events.length - 1][1].type === "characterEscape";
}
function _f(e) {
  return {
    flow: { 36: Pf },
    text: { 36: Df(e) }
  };
}
var Of = {};
function Rf(e) {
  const t = this, n = e || Of, r = t.data(), i = r.micromarkExtensions || (r.micromarkExtensions = []), l = r.fromMarkdownExtensions || (r.fromMarkdownExtensions = []), o = r.toMarkdownExtensions || (r.toMarkdownExtensions = []);
  i.push(_f(n)), l.push(Tf()), o.push(Ff(n));
}
var ce = /* @__PURE__ */ $t(Ii(), 1), Bf = ce.lazy(() => import("./AIMermaidDiagram.js").then((e) => e.t)), jf = ce.lazy(() => import("./AIAsciiDiagram.js").then((e) => e.t)), $f = ce.lazy(() => import("./AIChart2.js")), Hf = ce.lazy(() => import("./AITable2.js")), qf = ce.lazy(() => import("./AIForm2.js")), Uf = ce.lazy(() => import("./AISelect2.js")), Vf = ce.lazy(() => import("./AICodeBlock.js").then((e) => e.t).then((e) => ({ default: e.AICodeBlock })));
function Wf() {
  return /* @__PURE__ */ (0, _.jsx)("div", {
    className: "my-4 flex items-center justify-center p-8 rounded-xl border border-border bg-muted animate-pulse",
    children: /* @__PURE__ */ (0, _.jsx)("div", { className: "h-4 w-32 bg-accent rounded" })
  });
}
var Gf = [
  "chart",
  "select",
  "table",
  "form"
];
function Yf(e) {
  return Gf.includes(e);
}
var Xf = ["mermaid", "ascii"];
function Qf(e) {
  return Xf.includes(e);
}
var Kf = {
  chart: $f,
  select: Uf,
  table: Hf,
  form: qf
}, Jf = {
  mermaid: {
    Component: Bf,
    prop: "code"
  },
  ascii: {
    Component: jf,
    prop: "content"
  }
}, st = /* @__PURE__ */ (0, _.jsx)(Wf, {});
function Zf(e, t) {
  const n = Kf[e];
  return /* @__PURE__ */ (0, _.jsx)(ce.Suspense, {
    fallback: st,
    children: /* @__PURE__ */ (0, _.jsx)(n, { schema: t })
  });
}
function eh(e, t) {
  const { Component: n, prop: r } = Jf[e];
  return r === "code" ? /* @__PURE__ */ (0, _.jsx)(ce.Suspense, {
    fallback: st,
    children: /* @__PURE__ */ (0, _.jsx)(n, { code: t })
  }) : /* @__PURE__ */ (0, _.jsx)(ce.Suspense, {
    fallback: st,
    children: /* @__PURE__ */ (0, _.jsx)(n, { content: t })
  });
}
function th({ code: e, language: t, inverted: n }) {
  const r = /* @__PURE__ */ (0, _.jsx)(ce.Suspense, {
    fallback: st,
    children: /* @__PURE__ */ (0, _.jsx)(Vf, {
      code: e,
      language: t,
      showHeader: !0,
      showCopyButton: !0,
      className: n ? void 0 : "my-4"
    })
  });
  return n ? /* @__PURE__ */ (0, _.jsx)("div", {
    className: "my-4 [&_[data-slot=ai-code-block]]:bg-primary-foreground/10 [&_[data-slot=ai-code-block]]:border-primary-foreground/20 [&_[data-slot=ai-code-block-header]]:bg-primary-foreground/5 [&_[data-slot=ai-code-block-header]]:border-primary-foreground/20 [&_[data-slot=ai-code-block-header]_span]:!text-primary-foreground/60 [&_[data-slot=ai-code-block-header]_button]:!text-primary-foreground/60",
    style: Ti,
    children: r
  }) : r;
}
function nh(e = "default") {
  const t = e === "inverted";
  return function({ className: r, children: i }) {
    if (!r?.includes("language-")) return /* @__PURE__ */ (0, _.jsx)("code", {
      className: Q("px-1.5 py-0.5 rounded text-sm font-mono transition-colors", "break-words [overflow-wrap:anywhere]", t ? "bg-primary-foreground/15 text-primary-foreground" : "bg-accent text-foreground", r),
      children: i
    });
    const l = /language-(\w+)/.exec(r || ""), o = l ? l[1] : "plaintext", a = String(i).replace(/\n$/, "");
    if (Qf(o)) return eh(o, a);
    if (Yf(o)) try {
      return Zf(o, JSON.parse(a));
    } catch {
      return /* @__PURE__ */ (0, _.jsxs)("div", {
        className: Q("my-4 p-4 rounded-lg", t ? "border border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground text-sm" : "border border-destructive bg-destructive/20 text-destructive text-sm"),
        role: "alert",
        "data-slot": "ai-interactive-error",
        children: [
          /* @__PURE__ */ (0, _.jsxs)("span", {
            className: "font-semibold",
            children: [
              "Invalid ",
              o,
              " JSON:"
            ]
          }),
          " ",
          "Unable to parse the configuration. Please check the JSON syntax."
        ]
      });
    }
    return th({
      code: a,
      language: o,
      inverted: t
    });
  };
}
var rh = [Af, Rf], ih = [[xs, { output: "mathml" }]], ie = "min-w-0 max-w-full break-words [overflow-wrap:anywhere]", lh = {
  heading: {
    default: "text-foreground",
    inverted: "text-primary-foreground"
  },
  body: {
    default: "text-secondary-foreground",
    inverted: "text-primary-foreground/90"
  },
  link: {
    default: "text-primary",
    inverted: "text-primary-foreground"
  },
  muted: {
    default: "text-muted-foreground",
    inverted: "text-primary-foreground/70"
  },
  faint: {
    default: "text-text-quaternary",
    inverted: "text-primary-foreground/50"
  },
  border: {
    default: "border-border",
    inverted: "border-primary-foreground/25"
  },
  bgMuted: {
    default: "bg-muted",
    inverted: "bg-primary-foreground/20"
  }
};
function J(e, t) {
  return lh[t][e];
}
function oh(e) {
  return {
    h1: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("h1", {
      className: Q("text-display-xs font-bold mt-6 mb-4", ie, J(e, "heading"), t),
      ...r,
      children: n
    }),
    h2: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("h2", {
      className: Q("text-xl font-semibold mt-5 mb-3", ie, J(e, "heading"), t),
      ...r,
      children: n
    }),
    h3: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("h3", {
      className: Q("text-lg font-semibold mt-4 mb-2", ie, J(e, "heading"), t),
      ...r,
      children: n
    }),
    h4: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("h4", {
      className: Q("text-base font-semibold mt-3 mb-2", ie, J(e, "heading"), t),
      ...r,
      children: n
    }),
    p: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("p", {
      className: Q("text-base leading-relaxed mb-4", ie, J(e, "body"), t),
      ...r,
      children: n
    }),
    ul: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("ul", {
      className: Q("list-disc list-inside mb-4 space-y-1", ie, J(e, "body"), t),
      ...r,
      children: n
    }),
    ol: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("ol", {
      className: Q("list-decimal list-inside mb-4 space-y-1", ie, J(e, "body"), t),
      ...r,
      children: n
    }),
    li: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("li", {
      className: Q("leading-relaxed", ie, t),
      ...r,
      children: n
    }),
    a: ({ className: t, children: n, href: r, ...i }) => /* @__PURE__ */ (0, _.jsx)("a", {
      href: r,
      className: Q("underline underline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm", ie, J(e, "link"), e === "default" && "hover:text-primary", e === "inverted" && "hover:text-primary-foreground", t),
      target: "_blank",
      rel: "noopener noreferrer",
      ...i,
      children: n
    }),
    blockquote: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("blockquote", {
      className: Q("border-s-4 ps-4 py-2 my-4 italic", ie, J(e, "muted"), J(e, "border"), t),
      ...r,
      children: n
    }),
    code: nh(e),
    pre: ({ children: t }) => /* @__PURE__ */ (0, _.jsx)(_.Fragment, { children: t }),
    hr: ({ className: t, ...n }) => /* @__PURE__ */ (0, _.jsx)("hr", {
      className: Q("my-6", J(e, "border"), t),
      ...n
    }),
    table: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("section", {
      className: "overflow-x-auto my-4 [overflow-wrap:normal] [&_a]:break-normal [&_a]:[overflow-wrap:normal] [&_code]:break-normal [&_code]:[overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      "aria-label": "Data table",
      tabIndex: 0,
      children: /* @__PURE__ */ (0, _.jsx)("table", {
        className: Q("min-w-full border-collapse border [overflow-wrap:normal]", J(e, "border"), e === "inverted" && "!bg-transparent", t),
        ...r,
        children: n
      })
    }),
    thead: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("thead", {
      className: Q(e === "default" ? J(e, "bgMuted") : "!bg-transparent", t),
      ...r,
      children: n
    }),
    tbody: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("tbody", {
      className: Q(e === "default" ? "divide-y divide-border" : "divide-y divide-primary-foreground/20", t),
      ...r,
      children: n
    }),
    tr: ({ children: t, ...n }) => /* @__PURE__ */ (0, _.jsx)("tr", {
      ...n,
      children: t
    }),
    th: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("th", {
      className: Q("px-4 py-2 text-start text-sm font-semibold border", "[overflow-wrap:normal]", J(e, "body"), J(e, "border"), e === "inverted" && "!bg-transparent", t),
      ...r,
      children: n
    }),
    td: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("td", {
      className: Q("px-4 py-2 text-sm border", "[overflow-wrap:normal]", J(e, "body"), J(e, "border"), e === "inverted" && "!bg-transparent", t),
      ...r,
      children: n
    }),
    strong: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("strong", {
      className: Q("font-semibold", ie, J(e, "heading"), t),
      ...r,
      children: n
    }),
    em: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("em", {
      className: Q(ie, t),
      ...r,
      children: n
    }),
    del: ({ className: t, children: n, ...r }) => /* @__PURE__ */ (0, _.jsx)("del", {
      className: Q("line-through", ie, J(e, "faint"), t),
      ...r,
      children: n
    }),
    img: ({ className: t, alt: n, src: r, ...i }) => /* @__PURE__ */ (0, _.jsx)("img", {
      src: r,
      alt: n,
      className: Q("max-w-full h-auto rounded-lg my-4", t),
      loading: "lazy",
      ...i
    })
  };
}
var lr = /* @__PURE__ */ new Map();
function ah(e) {
  let t = lr.get(e);
  return t || (t = oh(e), lr.set(e, t)), t;
}
var uh = ce.memo(function({ children: t, className: n, variant: r = "default" }) {
  const i = ah(r);
  return /* @__PURE__ */ (0, _.jsx)("div", {
    "data-slot": "ai-markdown",
    className: Q("prose prose-gray max-w-none", ie, n),
    children: /* @__PURE__ */ (0, _.jsx)(Nu, {
      remarkPlugins: rh,
      rehypePlugins: ih,
      components: i,
      children: t
    })
  });
});
uh.displayName = "MarkdownRenderer";
export {
  uh as t
};

//# sourceMappingURL=markdown-renderer.js.map