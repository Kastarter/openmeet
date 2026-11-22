"use client";

import { DropdownMenu, toast } from "@openmeet/ui";
import {
  Bookmark,
  BookmarkCheck,
  Copy,
  Ellipsis,
  Forward,
  Languages,
  Link2,
  Pencil,
  Pin,
  PinOff,
  Quote,
  Trash2,
} from "lucide-react";
import { copyText } from "@/lib/clipboard";
import type { MessagingMessageDto } from "@/lib/messaging/contracts";

export type MessageActionsMenuMessage = Pick<MessagingMessageDto, "id" | "pinned" | "starred" | "text">;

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
  onCopyLink: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onForward: () => void;
  onPin: () => void;
  onQuote: () => void;
  onSave: () => void;
  onTranslate: () => void;
  own: boolean;
  pendingMutation: boolean;
  pendingPin: boolean;
  pendingStar: boolean;
  pinLabel: string;
  quoteLabel: string;
  saveLabel: string;
  translateLabel: string;
  unpinLabel: string;
  unsaveLabel: string;
}

/* Slack-sized rows: 32px with a mouse, 44px on touch screens. */
const ROW = "mx-1 py-1.5 font-medium pointer-coarse:py-3";

/**
 * The "More actions" menu on a message's hover bar. Reactions and Reply in
 * thread live on the bar itself, so they are not repeated here.
 */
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
  onCopyLink,
  onDelete,
  onEdit,
  onForward,
  onPin,
  onQuote,
  onSave,
  onTranslate,
  own,
  pendingMutation,
  pendingPin,
  pendingStar,
  pinLabel,
  quoteLabel,
  saveLabel,
  translateLabel,
  unpinLabel,
  unsaveLabel,
}: MessageActionsMenuProps) {
  const copyMessageText = async () => {
    try {
      await copyText(message.text);
      toast.success(copyTextSuccessMessage, { duration: 1600 });
    } catch {
      toast.error(copyTextErrorMessage);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenu.Trigger
        aria-label={actionLabel}
        className="inline-flex size-8 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent data-popup-open:text-foreground"
        title={actionLabel}
      >
        <Ellipsis aria-hidden="true" className="size-4" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Popup align="end" className="w-52 py-1" side="bottom" sideOffset={4}>
        {message.text ? (
          <DropdownMenu.Item className={ROW} icon={<Copy />} onClick={() => void copyMessageText()}>
            {copyTextLabel}
          </DropdownMenu.Item>
        ) : null}
        <DropdownMenu.Item className={ROW} icon={<Link2 />} onClick={onCopyLink}>
          {copyLinkLabel}
        </DropdownMenu.Item>
        {message.text ? (
          <DropdownMenu.Item className={ROW} icon={<Languages />} onClick={onTranslate}>
            {translateLabel}
          </DropdownMenu.Item>
        ) : null}
        <DropdownMenu.Item className={ROW} icon={<Quote />} onClick={onQuote}>
          {quoteLabel}
        </DropdownMenu.Item>
        <DropdownMenu.Item className={ROW} icon={<Forward />} onClick={onForward}>
          {forwardLabel}
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item
          className={ROW}
          disabled={pendingPin}
          icon={message.pinned ? <PinOff /> : <Pin />}
          onClick={onPin}
        >
          {message.pinned ? unpinLabel : pinLabel}
        </DropdownMenu.Item>
        <DropdownMenu.Item
          className={ROW}
          disabled={pendingStar}
          icon={message.starred ? <BookmarkCheck /> : <Bookmark />}
          onClick={onSave}
        >
          {message.starred ? unsaveLabel : saveLabel}
        </DropdownMenu.Item>
        {own ? (
          <>
            <DropdownMenu.Separator />
            <DropdownMenu.Item className={ROW} disabled={pendingMutation} icon={<Pencil />} onClick={onEdit}>
              {editLabel}
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={ROW}
              destructive
              disabled={pendingMutation}
              icon={<Trash2 />}
              onClick={onDelete}
            >
              {deleteLabel}
            </DropdownMenu.Item>
          </>
        ) : null}
      </DropdownMenu.Popup>
    </DropdownMenu>
  );
}
