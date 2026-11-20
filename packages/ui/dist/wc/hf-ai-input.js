import { a as p } from "./rolldown-runtime.js";
import { i as u, n as c } from "./vendor/react.js";
import { c as d, s as o } from "./_shared.js";
import { t as h } from "./AIInput.js";
var n = /* @__PURE__ */ p(u(), 1), m = c();
function b(e) {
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
function _(e) {
  const { _hostElement: t, ...r } = e, i = n.useMemo(() => t ? b(t) : {}, [t]);
  return n.createElement(h, {
    ...r,
    ...i
  });
}
var s = {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, m.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(s).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = s[e] || "string";
    this._props[e] = d(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = s[e] || "string";
    return o(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, i] of Object.entries(s)) if (r in this._props) e[r] = this._props[r];
    else {
      const l = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = o(this.getAttribute(l), i);
    }
    const t = n.createElement(_, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(s)) Object.defineProperty(a.prototype, e, {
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