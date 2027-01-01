"use client";

import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Hash,
  Link2,
  LoaderCircle,
  Mail,
  Paperclip,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiJson, MessagingRequestError } from "@/components/messaging/request";
import { ProfileAvatar } from "@/components/profile-avatar";
import type {
  MessagingMeetingInfoDto,
  MessagingRoomDto,
  MessagingRoomMemberDto,
  MessagingSharedLinkListDto,
  MessagingUserProfileDto,
} from "@/lib/messaging/contracts";

const SHARED_LINKS_PAGE_SIZE = 50;

export interface ConversationInfoPanelProps {
  onClose: () => void;
  room: MessagingRoomDto;
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "The messaging request failed.";
}

function formatFileSize(sizeBytes: string) {
  const bytes = Number(sizeBytes);
  if (!Number.isFinite(bytes) || bytes < 0) return `${sizeBytes} bytes`;
  if (bytes < 1_024) return `${bytes} bytes`;
  if (bytes < 1_024 ** 2) return `${(bytes / 1_024).toFixed(1)} KB`;
  if (bytes < 1_024 ** 3) return `${(bytes / 1_024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1_024 ** 3).toFixed(1)} GB`;
}

function isMemberRoom(room: MessagingRoomDto) {
  return room.kind === "channel" || room.kind === "group" || room.kind === "private";
}

function canManageMembers(room: MessagingRoomDto) {
  return room.actorRoles.some((role) => role === "owner" || role === "moderator");
}

/** Generated om_ usernames are internal ids, so they are never shown. */
function publicHandle(username: string | null | undefined) {
  if (!username || username.toLocaleLowerCase("en").startsWith("om_")) return null;
  return `@${username}`;
}

/** A response belongs to one endpoint, including its room and page offset. */
function useRoomData<T>(path: string | null, optional = false) {
  const [response, setResponse] = useState<{
    data: T | null;
    error: string | null;
    path: string;
  } | null>(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const { signal } = controller;
    void apiJson<T>(path, { signal })
      .then((data) => {
        if (!signal.aborted) setResponse({ data, error: null, path });
      })
      .catch((caught) => {
        if (signal.aborted) return;
        const missing = optional && caught instanceof MessagingRequestError && caught.status === 404;
        setResponse({ data: null, error: missing ? null : errorText(caught), path });
      });
    return () => controller.abort();
  }, [optional, path]);

  const current = response?.path === path ? response : null;
  return { data: current?.data, error: current?.error, loading: Boolean(path && !current) };
}

export function ConversationInfoPanel(props: ConversationInfoPanelProps) {
  return <ConversationInfo key={props.room.id} {...props} />;
}

function ConversationInfo({ onClose, room }: ConversationInfoPanelProps) {
  const peerUserId = room.kind === "direct" ? room.peerUserIds[0] ?? null : null;
  const memberRoom = isMemberRoom(room);
  const mayManageMembers = memberRoom && canManageMembers(room);
  const [linksOffset, setLinksOffset] = useState(0);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const [removedMemberIds, setRemovedMemberIds] = useState<string[]>([]);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const base = `/api/messaging/rooms/${encodeURIComponent(room.id)}`;
  const { data: profilePage, error: profileError, loading: profileLoading } =
    useRoomData<{ profile: MessagingUserProfileDto }>(
      peerUserId ? `/api/messaging/users/${encodeURIComponent(peerUserId)}/profile` : null,
    );
  const { data: meetingPage, error: meetingError, loading: meetingLoading } =
    useRoomData<{ meeting: MessagingMeetingInfoDto }>(`${base}/meeting`, true);
  const { data: roster, error: membersError, loading: membersLoading } =
    useRoomData<{ members: MessagingRoomMemberDto[] }>(memberRoom ? `${base}/members` : null);
  const { data: linksPage, error: linksError, loading: linksLoading } =
    useRoomData<MessagingSharedLinkListDto>(
      `${base}/links?limit=${SHARED_LINKS_PAGE_SIZE}&offset=${linksOffset}`,
    );
  const profile = profilePage?.profile;
  const meeting = meetingPage?.meeting;
  const links = linksPage?.links ?? [];
  const members = roster?.members.filter((member) => !removedMemberIds.includes(member.id)) ?? [];
  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [],
  );

  async function removeMember(memberId: string) {
    if (!mayManageMembers || removingMemberId) return;
    setRemoveError(null);
    setRemovingMemberId(memberId);
    try {
      const payload = await apiJson<{ removedUserId: string; roomId: string }>(
        `${base}/members/${encodeURIComponent(memberId)}`,
        { method: "DELETE" },
      );
      setRemovedMemberIds((current) => [...current, payload.removedUserId]);
    } catch (caught) {
      setRemoveError(errorText(caught));
    } finally {
      setRemovingMemberId(null);
    }
  }

  function formatDateTime(value: string | null) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
  }

  const linksHaveNextPage = links.length === SHARED_LINKS_PAGE_SIZE;
  const meetingSchedule = formatDateTime(meeting?.scheduledAt ?? null);
  const meetingEnd = formatDateTime(meeting?.endedAt ?? null);

  return (
    <aside
      aria-labelledby="portal-messaging-conversation-info-title"
      className="portal-messaging-thread-drawer portal-connect-chat-info-dialog portal-connect-chat-info-panel"
    >
      <header className="portal-messaging-thread-header flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-secondary-foreground" aria-hidden="true">
            {room.kind === "channel" ? <Hash className="size-5" /> : <Users className="size-5" />}
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-semibold" dir="auto" id="portal-messaging-conversation-info-title">
              {room.kind === "channel" ? "#" : ""}{room.displayName}
            </h2>
            <p className="truncate text-xs text-secondary-foreground" dir="auto">
              {room.description || room.topic || (memberRoom ? "Conversation members and shared details" : "Conversation details")}
            </p>
          </div>
        </div>
        <div className="portal-messaging-thread-header-actions">
          <button
            aria-label="Close conversation info"
            className="portal-messaging-thread-close"
            onClick={onClose}
            title="Close conversation info"
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
      </header>

      <div className="portal-messaging-thread-scroll" aria-live="polite">
        <div className="portal-messaging-settings-scroll flex flex-col gap-4 p-4">
          {room.kind === "direct" ? (
            <section className="portal-messaging-settings-section rounded-lg border border-border p-3">
              <h3 className="text-xs font-semibold tracking-wide text-secondary-foreground">Profile</h3>
              <div className="portal-messaging-settings-members">
                {profileLoading ? (
                  <p>
                    <LoaderCircle className="portal-messaging-spin" size={16} />
                    Loading profile…
                  </p>
                ) : profileError ? (
                  <p role="alert">{profileError}</p>
                ) : profile ? (
                  <article>
                    <span className="portal-messaging-room-avatar" aria-hidden="true">
                      <ProfileAvatar name={profile.name} size={32} src={profile.avatarUrl} />
                      <span
                        className="portal-messaging-presence"
                        data-presence={profile.presence}
                      />
                    </span>
                    <span className="portal-messaging-settings-member-copy">
                      <strong dir="auto">{profile.name}</strong>
                      <small dir="auto">
                        {[publicHandle(profile.username), profile.statusText].filter(Boolean).join(" · ")}
                      </small>
                      {profile.email ? (
                        <small>
                          <Mail aria-hidden="true" size={11} />
                          <a href={`mailto:${profile.email}`}>{profile.email}</a>
                        </small>
                      ) : null}
                    </span>
                  </article>
                ) : (
                  <p>No profile is available for this conversation.</p>
                )}
              </div>
            </section>
          ) : null}

          {memberRoom ? (
            <section className="portal-messaging-settings-section rounded-lg border border-border p-3">
              <h3 className="text-xs font-semibold tracking-wide text-secondary-foreground">Members</h3>
              <div className="portal-messaging-settings-members">
                {removeError ? <p role="alert">{removeError}</p> : null}
                {membersLoading ? (
                  <p>
                    <LoaderCircle className="portal-messaging-spin" size={16} />
                    Loading members…
                  </p>
                ) : membersError ? (
                  <p role="alert">{membersError}</p>
                ) : members.length ? (
                  members.map((member) => (
                    <article key={member.id}>
                      <span className="portal-messaging-room-avatar" aria-hidden="true">
                        <ProfileAvatar
                          name={member.name}
                          size={32}
                          src={`/api/profile/avatar/messaging/${encodeURIComponent(member.id)}`}
                        />
                        <span
                          className="portal-messaging-presence"
                          data-presence={member.presence}
                        />
                      </span>
                      <span className="portal-messaging-settings-member-copy">
                        <strong dir="auto">{member.name}</strong>
                        <small dir="auto">
                          {[publicHandle(member.username), member.statusText].filter(Boolean).join(" · ")}
                        </small>
                      </span>
                      <span className="portal-messaging-member-roles">
                        {member.roles.includes("owner") ? (
                          <span data-role="owner">Owner</span>
                        ) : null}
                        {member.roles.includes("moderator") ? <span>Moderator</span> : null}
                      </span>
                      {mayManageMembers ? (
                        <button
                          aria-label={`Remove ${member.name}`}
                          className="portal-messaging-add-members"
                          disabled={Boolean(removingMemberId)}
                          onClick={() => void removeMember(member.id)}
                          title={`Remove ${member.name}`}
                          type="button"
                        >
                          {removingMemberId === member.id ? (
                            <LoaderCircle className="portal-messaging-spin" size={15} />
                          ) : (
                            <Trash2 aria-hidden="true" size={15} />
                          )}
                          <span>Remove</span>
                        </button>
                      ) : null}
                    </article>
                  ))
                ) : (
                  <p>No members are available.</p>
                )}
              </div>
            </section>
          ) : null}

          <section className="portal-messaging-settings-section rounded-lg border border-border p-3">
            <h3 className="text-xs font-semibold tracking-wide text-secondary-foreground">Shared links</h3>
            <div className="portal-messaging-settings-members">
              {linksLoading ? (
                <p>
                  <LoaderCircle className="portal-messaging-spin" size={16} />
                  Loading shared links…
                </p>
              ) : linksError ? (
                <p role="alert">{linksError}</p>
              ) : links.length ? (
                links.map((link) => (
                  <article key={`${link.messageId}-${link.url}`}>
                    <span className="portal-messaging-room-symbol" aria-hidden="true">
                      <Link2 size={16} />
                    </span>
                    <span className="portal-messaging-settings-member-copy">
                      <a dir="auto" href={link.url} rel="noreferrer" target="_blank">
                        <strong>{link.title}</strong>
                      </a>
                      <small dir="auto">{link.url}</small>
                      <small>
                        {[publicHandle(link.posterUsername) ? `Posted by ${publicHandle(link.posterUsername)}` : null, formatDateTime(link.postedAt)].filter(Boolean).join(" · ")}
                      </small>
                    </span>
                  </article>
                ))
              ) : (
                <p>No shared links in this conversation.</p>
              )}
            </div>
            {!linksLoading && !linksError && (linksOffset > 0 || linksHaveNextPage) ? (
              <div className="portal-messaging-dialog-actions">
                <button
                  disabled={linksOffset === 0}
                  onClick={() =>
                    setLinksOffset((current) => Math.max(0, current - SHARED_LINKS_PAGE_SIZE))
                  }
                  type="button"
                >
                  <ChevronLeft aria-hidden="true" size={15} />
                  Previous
                </button>
                <button
                  disabled={!linksHaveNextPage}
                  onClick={() => setLinksOffset((current) => current + SHARED_LINKS_PAGE_SIZE)}
                  type="button"
                >
                  Next
                  <ChevronRight aria-hidden="true" size={15} />
                </button>
              </div>
            ) : null}
          </section>

          {meetingLoading ? null : meetingError ? (
            <section className="portal-messaging-settings-section rounded-lg border border-border p-3">
              <h3 className="text-xs font-semibold tracking-wide text-secondary-foreground">Meeting info</h3>
              <p role="alert">{meetingError}</p>
            </section>
          ) : meeting ? (
            <section className="portal-messaging-settings-section rounded-lg border border-border p-3">
              <h3 className="text-xs font-semibold tracking-wide text-secondary-foreground">Meeting info</h3>
              <div className="portal-messaging-settings-members">
                <article>
                  <span className="portal-messaging-room-symbol" aria-hidden="true">
                    <CalendarClock size={16} />
                  </span>
                  <span className="portal-messaging-settings-member-copy">
                    <strong dir="auto">{meeting.title}</strong>
                    {meetingSchedule ? <small>Starts {meetingSchedule}</small> : null}
                    {meetingEnd ? <small>Ended {meetingEnd}</small> : null}
                  </span>
                </article>
                <article>
                  <span className="portal-messaging-room-avatar" aria-hidden="true">
                    <ProfileAvatar
                      name={meeting.organizer.name}
                      size={32}
                      src={meeting.organizer.avatarUrl}
                    />
                    <span
                      className="portal-messaging-presence"
                      data-presence={meeting.organizer.presence}
                    />
                  </span>
                  <span className="portal-messaging-settings-member-copy">
                    <strong dir="auto">{meeting.organizer.name}</strong>
                    <small dir="auto">{["Organizer", publicHandle(meeting.organizer.username)].filter(Boolean).join(" · ")}</small>
                  </span>
                </article>
              </div>
              {meeting.agenda ? <p dir="auto">{meeting.agenda}</p> : null}
              {meeting.recordingUrl ? (
                <a href={meeting.recordingUrl} rel="noreferrer" target="_blank">
                  View recording
                </a>
              ) : null}
              <h3>Participants ({meeting.participants.length})</h3>
              <div className="portal-messaging-settings-members">
                {meeting.participants.length ? (
                  meeting.participants.map((participant) => (
                    <article key={participant.id}>
                      <span className="portal-messaging-room-symbol" aria-hidden="true">
                        <Users size={16} />
                      </span>
                      <span className="portal-messaging-settings-member-copy">
                        <strong dir="auto">{participant.name ?? participant.email}</strong>
                        <small dir="auto">
                          {participant.email} · {participant.status}
                          {participant.isCoHost ? " · Co-host" : ""}
                        </small>
                      </span>
                    </article>
                  ))
                ) : (
                  <p>No participants are listed.</p>
                )}
              </div>
              <h3>Attachments ({meeting.attachments.length})</h3>
              <div className="portal-messaging-settings-members">
                {meeting.attachments.length ? (
                  meeting.attachments.map((attachment) => (
                    <article key={attachment.id}>
                      <span className="portal-messaging-room-symbol" aria-hidden="true">
                        <Paperclip size={16} />
                      </span>
                      <span className="portal-messaging-settings-member-copy">
                        <strong dir="auto">{attachment.filename}</strong>
                        <small>
                          {attachment.contentType} · {formatFileSize(attachment.sizeBytes)}
                        </small>
                        <small>
                          Uploaded by {attachment.uploadedBy.name} · {formatDateTime(attachment.createdAt)}
                        </small>
                      </span>
                    </article>
                  ))
                ) : (
                  <p>No attachments are available.</p>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
