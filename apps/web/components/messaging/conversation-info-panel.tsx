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
import { useEffect, useMemo, useRef, useState } from "react";
import { ProfileAvatar } from "@/components/profile-avatar";
import type {
  MessagingMeetingInfoDto,
  MessagingRoomDto,
  MessagingRoomMemberDto,
  MessagingSharedLinkDto,
  MessagingSharedLinkListDto,
  MessagingUserProfileDto,
} from "@/lib/messaging/contracts";

const SHARED_LINKS_PAGE_SIZE = 50;

interface ApiEnvelope<T> {
  data?: T;
  error?: string;
  message?: string;
  ok: boolean;
}

class MessagingRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "MessagingRequestError";
    this.status = status;
  }
}

export interface ConversationInfoPanelProps {
  onClose: () => void;
  room: MessagingRoomDto;
}

async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.ok || payload.data === undefined) {
    throw new MessagingRequestError(
      payload.message ?? "The messaging request failed.",
      response.status,
    );
  }
  return payload.data;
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

export function ConversationInfoPanel({ onClose, room }: ConversationInfoPanelProps) {
  const [links, setLinks] = useState<MessagingSharedLinkDto[]>([]);
  const [linksError, setLinksError] = useState<string | null>(null);
  const [linksLoading, setLinksLoading] = useState(true);
  const [linksOffset, setLinksOffset] = useState(0);
  const [meeting, setMeeting] = useState<MessagingMeetingInfoDto | null>(null);
  const [meetingError, setMeetingError] = useState<string | null>(null);
  const [meetingLoading, setMeetingLoading] = useState(true);
  const [memberError, setMemberError] = useState<string | null>(null);
  const [members, setMembers] = useState<MessagingRoomMemberDto[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [profile, setProfile] = useState<MessagingUserProfileDto | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const linksOperationRef = useRef(0);
  const meetingOperationRef = useRef(0);
  const membersOperationRef = useRef(0);
  const profileOperationRef = useRef(0);
  const roomIdRef = useRef(room.id);
  const peerUserId = room.kind === "direct" ? room.peerUserIds[0] ?? null : null;
  const memberRoom = isMemberRoom(room);
  const mayManageMembers = memberRoom && canManageMembers(room);
  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [],
  );

  useEffect(() => {
    roomIdRef.current = room.id;
  }, [room.id]);

  useEffect(() => {
    const operation = ++profileOperationRef.current;
    if (!peerUserId) {
      setProfile(null);
      setProfileError(null);
      setProfileLoading(false);
      return;
    }

    setProfile(null);
    setProfileError(null);
    setProfileLoading(true);
    void apiJson<{ profile: MessagingUserProfileDto }>(
      `/api/messaging/users/${encodeURIComponent(peerUserId)}/profile`,
    )
      .then((payload) => {
        if (profileOperationRef.current !== operation) return;
        setProfile(payload.profile);
      })
      .catch((caught) => {
        if (profileOperationRef.current === operation) {
          setProfileError(errorText(caught));
        }
      })
      .finally(() => {
        if (profileOperationRef.current === operation) {
          setProfileLoading(false);
        }
      });
  }, [peerUserId]);

  useEffect(() => {
    const operation = ++membersOperationRef.current;
    if (!memberRoom) {
      setMemberError(null);
      setMembers([]);
      setMembersLoading(false);
      return;
    }

    setMemberError(null);
    setMembers([]);
    setMembersLoading(true);
    void apiJson<{ members: MessagingRoomMemberDto[] }>(
      `/api/messaging/rooms/${encodeURIComponent(room.id)}/members`,
    )
      .then((payload) => {
        if (membersOperationRef.current !== operation) return;
        setMembers(payload.members);
      })
      .catch((caught) => {
        if (membersOperationRef.current === operation) {
          setMemberError(errorText(caught));
        }
      })
      .finally(() => {
        if (membersOperationRef.current === operation) {
          setMembersLoading(false);
        }
      });
  }, [memberRoom, room.id]);

  useEffect(() => {
    setLinksOffset(0);
  }, [room.id]);

  useEffect(() => {
    const operation = ++linksOperationRef.current;
    setLinks([]);
    setLinksError(null);
    setLinksLoading(true);
    void apiJson<MessagingSharedLinkListDto>(
      `/api/messaging/rooms/${encodeURIComponent(room.id)}/links?limit=${SHARED_LINKS_PAGE_SIZE}&offset=${linksOffset}`,
    )
      .then((payload) => {
        if (linksOperationRef.current !== operation) return;
        setLinks(payload.links);
      })
      .catch((caught) => {
        if (linksOperationRef.current === operation) {
          setLinksError(errorText(caught));
        }
      })
      .finally(() => {
        if (linksOperationRef.current === operation) {
          setLinksLoading(false);
        }
      });
  }, [linksOffset, room.id]);

  useEffect(() => {
    const operation = ++meetingOperationRef.current;
    setMeeting(null);
    setMeetingError(null);
    setMeetingLoading(true);
    void apiJson<{ meeting: MessagingMeetingInfoDto }>(
      `/api/messaging/rooms/${encodeURIComponent(room.id)}/meeting`,
    )
      .then((payload) => {
        if (meetingOperationRef.current !== operation) return;
        setMeeting(payload.meeting);
      })
      .catch((caught) => {
        if (meetingOperationRef.current !== operation) return;
        if (caught instanceof MessagingRequestError && caught.status === 404) return;
        setMeetingError(errorText(caught));
      })
      .finally(() => {
        if (meetingOperationRef.current === operation) {
          setMeetingLoading(false);
        }
      });
  }, [room.id]);

  async function removeMember(memberId: string) {
    if (!mayManageMembers || removingMemberId) return;
    const roomId = room.id;
    setMemberError(null);
    setRemovingMemberId(memberId);
    try {
      const payload = await apiJson<{ removedUserId: string; roomId: string }>(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/members/${encodeURIComponent(memberId)}`,
        { method: "DELETE" },
      );
      if (roomIdRef.current !== roomId) return;
      setMembers((current) =>
        current.filter((member) => member.id !== payload.removedUserId),
      );
    } catch (caught) {
      if (roomIdRef.current === roomId) {
        setMemberError(errorText(caught));
      }
    } finally {
      if (roomIdRef.current === roomId) {
        setRemovingMemberId(null);
      }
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
                {membersLoading ? (
                  <p>
                    <LoaderCircle className="portal-messaging-spin" size={16} />
                    Loading members…
                  </p>
                ) : memberError ? (
                  <p role="alert">{memberError}</p>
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
