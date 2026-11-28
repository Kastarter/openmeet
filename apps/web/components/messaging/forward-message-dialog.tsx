"use client";

import { Dialog, Select, SelectItem, Textarea } from "@openmeet/ui";
import { Forward } from "lucide-react";
import type { FormEvent } from "react";
import type { MessagingRoomDto } from "@/lib/messaging/contracts";

export interface ForwardMessageDialogCopy {
  cancel: string;
  commentOptional: string;
  forward: string;
  forwardMessage: string;
  forwarding: string;
  forwardTo: string;
  selectRoom: string;
}

/**
 * Forward a message to another conversation: a preview of what is sent, a
 * conversation picker (nothing is preselected, so a message never lands in
 * the wrong place by default) and an optional comment.
 */
export function ForwardMessageDialog({
  comment,
  copy,
  error,
  isArabic,
  onClose,
  onCommentChange,
  onRoomChange,
  onSubmit,
  open,
  pending,
  preview,
  roomId,
  rooms,
  senderName,
}: {
  comment: string;
  copy: ForwardMessageDialogCopy;
  error: string | null;
  isArabic: boolean;
  onClose: () => void;
  onCommentChange: (value: string) => void;
  onRoomChange: (roomId: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  open: boolean;
  pending: boolean;
  preview: string;
  roomId: string;
  rooms: MessagingRoomDto[];
  senderName: string;
}) {
  // Channels first, then people, each alphabetical, as in the sidebar.
  const sorted = [...rooms].sort(
    (left, right) =>
      Number(left.kind === "direct") - Number(right.kind === "direct") ||
      left.displayName.localeCompare(right.displayName, "en", { sensitivity: "base" }),
  );
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !pending && onClose()}>
      <Dialog.Popup dir={isArabic ? "rtl" : "ltr"} layout="sectioned" size="md">
        <form className="flex min-h-0 flex-1 flex-col" noValidate onSubmit={onSubmit}>
          <Dialog.Header>
            <Dialog.HeaderContent>
              <Dialog.Title>{copy.forwardMessage}</Dialog.Title>
            </Dialog.HeaderContent>
          </Dialog.Header>
          <Dialog.Body className="gap-5">
            <blockquote className="rounded-lg border-s-2 border-border-prominent bg-surface-1 px-3 py-2 text-sm">
              <p className="font-semibold text-foreground">{senderName}</p>
              <p className="mt-0.5 line-clamp-4 whitespace-pre-wrap break-words text-secondary-foreground" dir="auto">
                {preview}
              </p>
            </blockquote>
            <Select
              disabled={pending}
              label={copy.forwardTo}
              name="forwardRoom"
              onValueChange={onRoomChange}
              placeholder={copy.selectRoom}
              value={roomId}
            >
              {sorted.map((room) => (
                <SelectItem key={room.id} value={room.id}>
                  {room.kind === "channel" ? `#${room.displayName}` : room.displayName}
                </SelectItem>
              ))}
            </Select>
            <Textarea
              dir="auto"
              disabled={pending}
              label={copy.commentOptional}
              maxLength={1_000}
              name="forwardComment"
              onChange={(event) => onCommentChange(event.target.value)}
              rows={3}
              value={comment}
            />
            {error ? (
              <p className="text-[13px] text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </Dialog.Body>
          <Dialog.Footer layout="horizontal">
            <Dialog.Cancel appearance="ghost" className="max-sm:h-11" disabled={pending}>
              {copy.cancel}
            </Dialog.Cancel>
            <Dialog.Action
              className="max-sm:h-11"
              disabled={!roomId}
              loading={pending}
              startIcon={<Forward aria-hidden="true" className="size-4" />}
              type="submit"
            >
              {pending ? copy.forwarding : copy.forward}
            </Dialog.Action>
          </Dialog.Footer>
        </form>
      </Dialog.Popup>
    </Dialog>
  );
}
