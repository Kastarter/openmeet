import { t as p } from "./FileUpload.js";
import { c, s } from "./_shared.js";
import o from "react";
import { createRoot as d } from "react-dom/client";
function h(e) {
  return {
    onFilesSelected: (t) => {
      e.dispatchEvent(new CustomEvent("files-selected", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onFileRemove: (t) => {
      e.dispatchEvent(new CustomEvent("file-remove", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onFileCancel: (t) => {
      e.dispatchEvent(new CustomEvent("file-cancel", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function u(e) {
  const { _hostElement: t, ...r } = e, n = o.useMemo(() => t ? h(t) : {}, [t]);
  return o.createElement(p, {
    ...r,
    ...n
  });
}
var i = {
  files: "json",
  areaProps: "json"
}, l = class extends HTMLElement {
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
    this.appendChild(t), this._root = d(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(i).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = i[e] || "string";
    this._props[e] = c(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = i[e] || "string";
    return s(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, n] of Object.entries(i)) if (r in this._props) e[r] = this._props[r];
    else {
      const a = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = s(this.getAttribute(a), n);
    }
    const t = o.createElement(u, {
      ...e,
      _hostElement: this
    }, o.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(i)) Object.defineProperty(l.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-file-upload") && customElements.define("hf-file-upload", l);
export {
  l as FileUploadWC,
  l as default
};

//# sourceMappingURL=hf-file-upload.js.map