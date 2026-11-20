import { a as e, i, n as o, o as r, t as c, u as m } from "./_shared.js";
import { t as p } from "./AIMessage.js";
import h from "react";
var a = {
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
}, n = class extends c {
  get propDefs() {
    return a;
  }
  static get observedAttributes() {
    return Object.keys(a).map(i);
  }
  _renderReact() {
    const t = this._readAllProps();
    return h.createElement(p, {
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
r(n, {
  ...a,
  type: "string"
});
m("hf-ai-message", n);
export {
  n as AIMessageWC,
  n as default
};

//# sourceMappingURL=hf-ai-message.js.map