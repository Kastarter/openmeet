"use client";

import { toast } from "@openmeet/ui";
import {
  Bookmark,
  Copy,
  Ellipsis,
  Forward,
  Languages,
  Pencil,
  Pin,
  Quote,
  Reply,
  Trash2,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { EmojiPicker } from "@/components/messaging/emoji-picker";
import { copyText } from "@/lib/clipboard";
import type { MessagingMessageDto } from "@/lib/messaging/contracts";

const COMMON_REACTIONS = [
  { character: "👍", shortname: "thumbsup" },
  { character: "❤️", shortname: "heart" },
  { character: "😂", shortname: "joy" },
  { character: "🎉", shortname: "tada" },
  { character: "👀", shortname: "eyes" },
  { character: "🤔", shortname: "thinking" },
] as const;

export type MessageActionsMenuMessage = Pick<
  MessagingMessageDto,
  "id" | "pinned" | "reactions" | "starred" | "text"
>;

export interface MessageActionsMenuProps {
  actionLabel: string;
  copyLinkLabel: string;
  copyTextErrorMessage: string;
  copyTextLabel: string;
  copyTextSuccessMessage: string;
  deleteLabel: string;
  editLabel: string;
  forwardLabel: string;
  message: MessageActionsMenuMessage;
  moreReactionsLabel: string;
  onCopyLink: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onForward: () => void;
  onPin: () => void;
  onQuote: () => void;
  onReply: () => void;
  onSave: () => void;
  onToggleReaction: (shortname: string) => void;
  onTranslate: () => void;
  own: boolean;
  pendingMutation: boolean;
  pendingPin: boolean;
  pendingReactions: ReadonlySet<string>;
  pendingStar: boolean;
  pinLabel: string;
  quoteLabel: string;
  reactLabel: string;
  removeReactionLabel: string;
  replyLabel: string;
  saveLabel: string;
  translateLabel: string;
  unpinLabel: string;
  unsaveLabel: string;
  /** Inside a hover toolbar: always visible, toolbar-sized trigger. */
  inline?: boolean;
}

function reactionName(reaction: string) {
  return reaction.replace(/^:+|:+$/g, "");
}

function reactionKey(reaction: string) {
  return ":" + reactionName(reaction).toLocaleLowerCase("en") + ":";
}

function reactionOperationKey(messageId: string, reaction: string) {
  return messageId + "\u0000" + reactionName(reaction);
}

export function MessageActionsMenu({
  actionLabel,
  copyLinkLabel,
  copyTextErrorMessage,
  copyTextLabel,
  copyTextSuccessMessage,
  deleteLabel,
  editLabel,
  forwardLabel,
  message,
  moreReactionsLabel,
  onCopyLink,
  onDelete,
  onEdit,
  onForward,
  onPin,
  onQuote,
  onReply,
  onSave,
  onToggleReaction,
  onTranslate,
  own,
  pendingMutation,
  pendingPin,
  pendingReactions,
  pendingStar,
  pinLabel,
  quoteLabel,
  reactLabel,
  removeReactionLabel,
  replyLabel,
  saveLabel,
  translateLabel,
  unpinLabel,
  unsaveLabel,
  inline = false,
}: MessageActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [placement, setPlacement] = useState<"above" | "below">("below");
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({
    position: "fixed",
    visibility: "hidden",
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setEmojiPickerOpen(false);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const placeMenu = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!trigger || !menu) return;
      const gutter = 8;
      const gap = 8;
      const width = Math.max(1, Math.min(280, window.innerWidth - gutter * 2));
      const availableBelow = Math.max(
        0,
        window.innerHeight - trigger.bottom - gap - gutter,
      );
      const availableAbove = Math.max(0, trigger.top - gap - gutter);
      const placeAbove =
        availableBelow < Math.min(menu.scrollHeight, 520) &&
        availableAbove > availableBelow;
      const maxHeight = Math.max(
        1,
        Math.min(520, placeAbove ? availableAbove : availableBelow),
      );
      const renderedHeight = Math.min(menu.scrollHeight, maxHeight);
      const left = Math.min(
        window.innerWidth - width - gutter,
        Math.max(gutter, trigger.right - width),
      );
      const top = placeAbove
        ? Math.max(gutter, trigger.top - gap - renderedHeight)
        : Math.min(
            window.innerHeight - gutter - renderedHeight,
            trigger.bottom + gap,
          );
      setPlacement(placeAbove ? "above" : "below");
      setMenuStyle({
        left,
        maxHeight,
        position: "fixed",
        top,
        visibility: "visible",
        width,
      });
    };
    const closeFromPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target) &&
        !emojiPickerOpen
      ) {
        setEmojiPickerOpen(false);
        setOpen(false);
      }
    };
    const closeFromKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEmojiPickerOpen(false);
        setOpen(false);
      }
    };
    placeMenu();
    document.addEventListener("pointerdown", closeFromPointer);
    window.addEventListener("scroll", placeMenu, true);
    window.addEventListener("resize", placeMenu);
    window.addEventListener("keydown", closeFromKeyboard);
    return () => {
      document.removeEventListener("pointerdown", closeFromPointer);
      window.removeEventListener("scroll", placeMenu, true);
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("keydown", closeFromKeyboard);
    };
  }, [emojiPickerOpen, open]);

  const choose = (action: () => void) => {
    action();
    closeMenu();
  };

  const copyMessageText = async () => {
    try {
      await copyText(message.text);
      toast.success(copyTextSuccessMessage, { duration: 1600 });
    } catch {
      toast.error(copyTextErrorMessage);
    }
  };

  return (
    <div
      className={
        inline
          ? "relative flex"
          : "portal-messaging-message-actions opacity-0 transition-opacity group-hover/message:opacity-100 group-focus-within/message:opacity-100"
      }
      ref={containerRef}
    >
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={actionLabel}
        className={
          inline
            ? "flex size-8 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            : "portal-messaging-message-actions-trigger flex size-7 items-center justify-center rounded-md text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground"
        }
        onClick={() => {
          setEmojiPickerOpen(false);
          setOpen((current) => !current);
        }}
        ref={triggerRef}
        title={actionLabel}
        type="button"
      >
        <Ellipsis aria-hidden="true" size={inline ? 16 : 18} />
      </button>
      {open
        ? createPortal(
            <div
              aria-label={actionLabel}
              className="portal-messaging-message-actions-menu"
              data-placement={placement}
              ref={menuRef}
              role="menu"
              style={menuStyle}
            >
              <span className="portal-messaging-message-actions-label">
                {reactLabel}
              </span>
              <div
                aria-label={reactLabel}
                className="portal-messaging-reaction-picker"
                role="group"
                style={{ gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}
              >
                {COMMON_REACTIONS.map((reaction) => {
                  const key = reactionKey(reaction.shortname);
                  const mineReacted = message.reactions[key]?.mineReacted ?? false;
                  const reactionLabel = mineReacted
                    ? removeReactionLabel
                    : reactLabel;
                  return (
                    <button
                      aria-checked={mineReacted}
                      aria-label={reactionLabel + ": " + reaction.shortname}
                      data-reacted={String(mineReacted)}
                      disabled={pendingReactions.has(
                        reactionOperationKey(message.id, reaction.shortname),
                      )}
                      key={reaction.shortname}
                      onClick={() => choose(() => onToggleReaction(reaction.shortname))}
                      role="menuitemcheckbox"
                      title={reactionLabel + ": " + reaction.shortname}
                      type="button"
                    >
                      {reaction.character}
                    </button>
                  );
                })}
                <EmojiPicker
                  disabled={pendingMutation}
                  onOpenChange={setEmojiPickerOpen}
                  onSelect={(shortname) =>
                    choose(() => onToggleReaction(shortname))
                  }
                  triggerClassName="portal-messaging-reaction-picker-button"
                  triggerLabel={moreReactionsLabel}
                />
              </div>
              <button
                className="portal-messaging-message-action-row"
                onClick={() => void choose(() => void copyMessageText())}
                role="menuitem"
                type="button"
              >
                <Copy aria-hidden="true" size={16} />
                <span>{copyTextLabel}</span>
              </button>
              <button
                className="portal-messaging-message-action-row"
                onClick={() => choose(onCopyLink)}
                role="menuitem"
                type="button"
              >
                <Copy aria-hidden="true" size={16} />
                <span>{copyLinkLabel}</span>
              </button>
              <button
                className="portal-messaging-message-action-row"
                onClick={() => choose(onTranslate)}
                role="menuitem"
                type="button"
              >
                <Languages aria-hidden="true" size={16} />
                <span>{translateLabel}</span>
              </button>
              <button
                className="portal-messaging-message-action-row"
                onClick={() => choose(onReply)}
                role="menuitem"
                type="button"
              >
                <Reply aria-hidden="true" size={16} />
                <span>{replyLabel}</span>
              </button>
              <button
                className="portal-messaging-message-action-row"
                onClick={() => choose(onQuote)}
                role="menuitem"
                type="button"
              >
                <Quote aria-hidden="true" size={16} />
                <span>{quoteLabel}</span>
              </button>
              <button
                className="portal-messaging-message-action-row"
                onClick={() => choose(onForward)}
                role="menuitem"
                type="button"
              >
                <Forward aria-hidden="true" size={16} />
                <span>{forwardLabel}</span>
              </button>
              <button
                aria-checked={message.pinned}
                className="portal-messaging-message-action-row"
                disabled={pendingPin}
                onClick={() => choose(onPin)}
                role="menuitemcheckbox"
                type="button"
              >
                <Pin aria-hidden="true" size={16} />
                <span>{message.pinned ? unpinLabel : pinLabel}</span>
              </button>
              <button
                aria-checked={message.starred}
                className="portal-messaging-message-action-row"
                disabled={pendingStar}
                onClick={() => choose(onSave)}
                role="menuitemcheckbox"
                type="button"
              >
                <Bookmark aria-hidden="true" size={16} />
                <span>{message.starred ? unsaveLabel : saveLabel}</span>
              </button>
              {own ? (
                <>
                  <button
                    className="portal-messaging-message-action-row"
                    disabled={pendingMutation}
                    onClick={() => choose(onEdit)}
                    role="menuitem"
                    type="button"
                  >
                    <Pencil aria-hidden="true" size={16} />
                    <span>{editLabel}</span>
                  </button>
                  <button
                    className="portal-messaging-message-action-row"
                    data-danger="true"
                    disabled={pendingMutation}
                    onClick={() => choose(onDelete)}
                    role="menuitem"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                    <span>{deleteLabel}</span>
                  </button>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
