import { a as i } from "./rolldown-runtime.js";
import { i as r } from "./vendor/react.js";
import { a as e, i as c, n as o, o as m, t as p, u as h } from "./_shared.js";
import { t as l } from "./AIMessage.js";
var b = /* @__PURE__ */ i(r(), 1), a = {
  content: "string",
  senderName: "string",
  timestamp: "string",
  avatar: "json",
  isAgent: "boolean",
  compact: "boolean",
  isTyping: "boolean",
  markdown: "boolean",
  attachments: "json",
  reactions: "json",
  showActions: "boolean",
  thumbsUpActive: "boolean",
  thumbsDownActive: "boolean"
}, n = class extends p {
  get propDefs() {
    return a;
  }
  static get observedAttributes() {
    return Object.keys(a).map(c);
  }
  _renderReact() {
    const t = this._readAllProps();
    return b.createElement(l, {
      type: t.type ?? "received",
      content: t.content,
      senderName: t.senderName,
      timestamp: t.timestamp,
      avatar: t.avatar,
      isAgent: t.isAgent ?? !1,
      compact: t.compact ?? !1,
      isTyping: t.isTyping ?? !1,
      markdown: t.markdown ?? !1,
      attachments: o(t.attachments),
      reactions: o(t.reactions),
      showActions: t.showActions ?? !1,
      thumbsUpActive: t.thumbsUpActive ?? !1,
      thumbsDownActive: t.thumbsDownActive ?? !1,
      onThumbsUp: () => e(this, "thumbs-up"),
      onThumbsDown: () => e(this, "thumbs-down"),
      onCopy: () => e(this, "copy"),
      onShowList: () => e(this, "show-list"),
      onInteraction: (s) => e(this, "interaction", s),
      onReactionClick: (s) => e(this, "reaction-click", s),
      onAttachmentClick: (s) => e(this, "attachment-click", s)
    });
  }
};
m(n, {
  ...a,
  type: "string"
});
h("hf-ai-message", n);
export {
  n as AIMessageWC,
  n as default
};

//# sourceMappingURL=hf-ai-message.js.map