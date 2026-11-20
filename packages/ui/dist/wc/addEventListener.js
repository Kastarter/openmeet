function d(e, n, r, t) {
  return e.addEventListener(n, r, t), () => {
    e.removeEventListener(n, r, t);
  };
}
export {
  d as t
};

//# sourceMappingURL=addEventListener.js.map