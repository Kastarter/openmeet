import { c as p, s as i } from "./_shared.js";
import { t as u } from "./AIInput.js";
import r from "react";
import { createRoot as c } from "react-dom/client";
function d(e) {
  return {
    onChange: (t) => {
      e.dispatchEvent(new CustomEvent("change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onSubmit: (t) => {
      e.dispatchEvent(new CustomEvent("submit", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onRemoveFile: (t) => {
      e.dispatchEvent(new CustomEvent("remove-file", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onCancelUpload: (t) => {
      e.dispatchEvent(new CustomEvent("cancel-upload", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onRetryUpload: (t) => {
      e.dispatchEvent(new CustomEvent("retry-upload", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onRemoveAllFiles: (t) => {
      e.dispatchEvent(new CustomEvent("remove-all-files", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onFilesSelected: (t) => {
      e.dispatchEvent(new CustomEvent("files-selected", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function h(e) {
  const { _hostElement: t, ...s } = e, o = r.useMemo(() => t ? d(t) : {}, [t]);
  return r.createElement(u, {
    ...s,
    ...o
  });
}
var n = {
  state: "string",
  variant: "string",
  placeholder: "string",
  value: "string",
  defaultValue: "string",
  uploadingFiles: "json",
  accept: "string",
  multiple: "boolean",
  dropText: "string",
  disabled: "boolean",
  className: "string",
  leadingActions: "json",
  trailingActions: "json",
  submitButton: "json",
  defaultButton: "json",
  leadingIcon: "json",
  pasteAsFile: "json"
}, a = class extends HTMLElement {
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
    for (const s of Array.from(this.childNodes))
      s.nodeType === Node.TEXT_NODE && !s.textContent?.trim() || e.push(s);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = c(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(n).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const s = n[e] || "string";
    this._props[e] = p(t, s), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), s = n[e] || "string";
    return i(this.getAttribute(t), s);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [s, o] of Object.entries(n)) if (s in this._props) e[s] = this._props[s];
    else {
      const l = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[s] = i(this.getAttribute(l), o);
    }
    const t = r.createElement(h, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(n)) Object.defineProperty(a.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-input") && customElements.define("hf-ai-input", a);
export {
  a as AIInputWC,
  a as default
};

//# sourceMappingURL=hf-ai-input.js.map