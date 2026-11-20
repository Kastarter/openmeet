function a() {
  return typeof navigator > "u" ? {
    userAgent: "",
    platform: "",
    maxTouchPoints: 0
  } : {
    userAgent: navigator.userAgent,
    platform: navigator.platform ?? "",
    maxTouchPoints: navigator.maxTouchPoints ?? 0
  };
}
var { userAgent: r, platform: t, maxTouchPoints: o } = a(), e = r.toLowerCase(), n = t.toLowerCase();
export {
  e as n,
  o as r,
  n as t
};

//# sourceMappingURL=shared.js.map