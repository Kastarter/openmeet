"use client";

import { useEffect, useState } from "react";
import { Download, Paperclip, Trash2 } from "lucide-react";
import { toast } from "@openmeet/ui";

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

export function MeetingAttachmentsPanel({
  attachments,
  meetingId,
}: {
  attachments: MeetingAttachmentRow[];
  meetingId: string;
}) {
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<string | null>(
    null,
  );
  const [rows, setRows] = useState(attachments);

  useEffect(() => setRows(attachments), [attachments]);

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
                <a
                  className="portal-attachment-name"
                  href={`/api/meetings/${encodeURIComponent(meetingId)}/attachments/${encodeURIComponent(attachment.id)}/download`}
                >
                  {attachment.filename}
                </a>
                <p className="portal-attachment-meta">
                  {formatAttachmentSize(attachment.sizeBytes)} · Uploaded by{" "}
                  {attachment.uploadedByName}
                </p>
              </div>
              <div className="portal-attachment-actions">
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
