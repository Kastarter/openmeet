"use client";

import { useEffect, useState } from "react";
import { Download, Paperclip, Trash2 } from "lucide-react";
import { toast } from "@openmeet/ui";

import {
  FilePreviewProvider,
  useFilePreview,
} from "@/components/messaging/file-preview/file-preview-provider";
import { OpenAttachmentInSpaceButton } from "@/components/spaces/entry-points";
import type { MeetingAiFile } from "@/lib/meeting-ai/protocol";

/** Same name as `MEETING_ATTACHMENT_ADDED_EVENT` in the Meeting AI panel. */
const ATTACHMENT_ADDED_EVENT = "openmeet:meeting-attachment-added";

interface MeetingAttachmentRow {
  canDelete: boolean;
  contentType: string;
  createdAt: string;
  filename: string;
  id: string;
  sizeBytes: string;
  uploadedByName: string;
}

function formatAttachmentSize(value: string) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes < 1) {
    return "size unavailable";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function attachmentError(body: unknown, status: number) {
  if (
    body
    && typeof body === "object"
    && "error" in body
    && typeof (body as { error?: unknown }).error === "string"
  ) {
    return (body as { error: string }).error;
  }

  return `Attachment request failed (${status}).`;
}

export function MeetingAttachmentsPanel(props: {
  attachments: MeetingAttachmentRow[];
  meetingId: string;
}) {
  return (
    <FilePreviewProvider>
      <MeetingAttachmentsList {...props} />
    </FilePreviewProvider>
  );
}

function MeetingAttachmentsList({
  attachments,
  meetingId,
}: {
  attachments: MeetingAttachmentRow[];
  meetingId: string;
}) {
  const { openFile } = useFilePreview();
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<string | null>(
    null,
  );
  const [snapshot, setSnapshot] = useState(attachments);
  const [rows, setRows] = useState(attachments);

  // Replace local edits before presenting a newer server snapshot.
  if (snapshot !== attachments) {
    setSnapshot(attachments);
    setRows(attachments);
  }

  // Files Meeting AI creates appear here without a reload.
  useEffect(() => {
    function onAdded(event: Event) {
      const detail = (event as CustomEvent<{ file?: MeetingAiFile; meetingId?: string }>).detail;
      const file = detail?.file;
      if (!file || detail.meetingId !== meetingId) return;
      setRows((current) =>
        current.some((row) => row.id === file.id)
          ? current
          : [
              {
                canDelete: true,
                contentType: file.contentType,
                createdAt: new Date().toISOString(),
                filename: file.filename,
                id: file.id,
                sizeBytes: String(file.sizeBytes),
                uploadedByName: "you with OpenMeet AI",
              },
              ...current,
            ],
      );
    }
    window.addEventListener(ATTACHMENT_ADDED_EVENT, onAdded);
    return () => window.removeEventListener(ATTACHMENT_ADDED_EVENT, onAdded);
  }, [meetingId]);

  const downloadUrl = (attachment: MeetingAttachmentRow) =>
    `/api/meetings/${encodeURIComponent(meetingId)}/attachments/${encodeURIComponent(attachment.id)}/download`;
  const previewFiles = rows.map((row) => ({
    name: row.filename,
    size: Number(row.sizeBytes) || null,
    type: row.contentType,
    url: downloadUrl(row),
  }));

  async function deleteAttachment(attachment: MeetingAttachmentRow) {
    if (deletingAttachmentId) {
      return;
    }

    setDeletingAttachmentId(attachment.id);
    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(meetingId)}/attachments/${encodeURIComponent(attachment.id)}`,
        { method: "DELETE" },
      );
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(attachmentError(body, response.status));
      }

      setRows((current) => current.filter((row) => row.id !== attachment.id));
      toast.success("Attachment deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete the attachment.",
      );
    } finally {
      setDeletingAttachmentId(null);
    }
  }

  return (
    <section
      aria-labelledby="meeting-attachments-title"
      className="portal-room-detail-card portal-attachments-panel"
    >
      <div className="portal-attachments-head">
        <div className="portal-attachments-heading">
          <Paperclip aria-hidden="true" size={15} />
          <h3 id="meeting-attachments-title">Attachments</h3>
        </div>
        <span className="portal-attachments-count">{rows.length}</span>
      </div>

      {rows.length === 0 ? (
        <p className="portal-attachments-empty">
          No files have been attached to this meeting yet.
        </p>
      ) : (
        <ul className="portal-attachments-list">
          {rows.map((attachment) => (
            <li className="portal-attachment-row" key={attachment.id}>
              <Paperclip
                aria-hidden="true"
                className="portal-attachment-icon"
                size={16}
              />
              <div className="portal-attachment-body">
                <button
                  className="portal-attachment-name cursor-pointer text-start hover:underline"
                  onClick={() => {
                    const file = previewFiles.find((entry) => entry.url === downloadUrl(attachment));
                    if (file) openFile(file, previewFiles);
                  }}
                  type="button"
                >
                  {attachment.filename}
                </button>
                <p className="portal-attachment-meta">
                  {formatAttachmentSize(attachment.sizeBytes)} · Uploaded by{" "}
                  {attachment.uploadedByName}
                </p>
              </div>
              <div className="portal-attachment-actions">
                <OpenAttachmentInSpaceButton
                  attachmentId={attachment.id}
                  className="portal-attachment-action"
                  filename={attachment.filename}
                  meetingId={meetingId}
                />
                <a
                  aria-label={`Download ${attachment.filename}`}
                  className="portal-attachment-action"
                  href={`/api/meetings/${encodeURIComponent(meetingId)}/attachments/${encodeURIComponent(attachment.id)}/download`}
                  title="Download attachment"
                >
                  <Download aria-hidden="true" size={16} />
                </a>
                {attachment.canDelete ? (
                  <button
                    aria-label={`Delete ${attachment.filename}`}
                    className="portal-attachment-action portal-attachment-action-danger"
                    disabled={deletingAttachmentId === attachment.id}
                    onClick={() => void deleteAttachment(attachment)}
                    title="Delete attachment"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
