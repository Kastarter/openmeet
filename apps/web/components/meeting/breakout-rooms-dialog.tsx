"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertDialog,
  Badge,
  Button,
  Dialog,
  Input,
  Select,
  SelectItem,
  Separator,
  toast,
} from "@openmeet/ui";
import { LogIn, Plus, Trash2, Users } from "lucide-react";

import {
  getJitsiControlApi,
  readString,
  runJitsiCommand,
  useJitsiEvent,
} from "@/components/meeting/jitsi-api";
import type { MeetingRosterEntry } from "@/components/meeting/use-meeting-control-surface";

const MAIN_ROOM_VALUE = "main";

interface BreakoutRoom {
  id: string;
  isMainRoom: boolean;
  jid: string;
  name: string;
  participantIds: string[];
  participantNames: string[];
}

function normalizeBreakoutRooms(value: unknown): BreakoutRoom[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const container = (value as { rooms?: unknown }).rooms ?? value;
  const entries = Array.isArray(container)
    ? container
    : container && typeof container === "object"
      ? Object.values(container as Record<string, unknown>)
      : [];
  const rooms: BreakoutRoom[] = [];

  for (const entry of entries) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const record = entry as {
      id?: unknown;
      isMainRoom?: unknown;
      jid?: unknown;
      name?: unknown;
      participants?: unknown;
    };
    const jid = readString(record.jid);
    const id = readString(record.id) || jid;

    if (!id) {
      continue;
    }

    const rawParticipants = Array.isArray(record.participants)
      ? record.participants
      : record.participants && typeof record.participants === "object"
        ? Object.values(record.participants as Record<string, unknown>)
        : [];
    const participantNames: string[] = [];
    const participantIds: string[] = [];

    for (const participant of rawParticipants) {
      if (!participant || typeof participant !== "object") {
        continue;
      }

      const participantRecord = participant as { displayName?: unknown; id?: unknown };
      participantNames.push(readString(participantRecord.displayName, "Participant"));
      const participantId = readString(participantRecord.id);

      if (participantId) {
        participantIds.push(participantId);
      }
    }

    rooms.push({
      id,
      isMainRoom: record.isMainRoom === true,
      jid,
      name: readString(record.name, record.isMainRoom === true ? "Main room" : "Breakout room"),
      participantIds,
      participantNames,
    });
  }

  return rooms;
}

/**
 * Breakout rooms driven by Jitsi's native breakout support
 * (`add-breakout-room`, `auto-assign-to-breakout-rooms`, `send-participant-to-room`,
 * `join-breakout-room`, `close-breakout-room`, `remove-breakout-room`) with live
 * state from `list-breakout-rooms` plus the `breakoutRoomsUpdated` event.
 */
export function BreakoutRoomsDialog({
  enabled,
  isHost,
  onClose,
  open,
  roster,
}: {
  enabled: boolean;
  isHost: boolean;
  onClose: () => void;
  open: boolean;
  roster: MeetingRosterEntry[];
}) {
  const [rooms, setRooms] = useState<BreakoutRoom[]>([]);
  const [newRoomName, setNewRoomName] = useState("");
  const [removeTarget, setRemoveTarget] = useState<BreakoutRoom | null>(null);

  const refresh = useCallback(() => {
    const api = getJitsiControlApi();

    if (!api?.listBreakoutRooms) {
      return;
    }

    void Promise.resolve(api.listBreakoutRooms())
      .then((value) => setRooms(normalizeBreakoutRooms(value)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!enabled || !open) {
      return;
    }

    refresh();
  }, [enabled, open, refresh]);

  useJitsiEvent(
    "breakoutRoomsUpdated",
    (event) => setRooms(normalizeBreakoutRooms(event)),
    enabled,
  );

  const breakoutRooms = rooms.filter((room) => !room.isMainRoom);

  function requireCall(dispatched: boolean) {
    if (!dispatched) {
      toast.error("The call is not ready yet. Try again in a moment.");
    }

    return dispatched;
  }

  function addRoom() {
    const name = newRoomName.trim().slice(0, 60);

    if (requireCall(runJitsiCommand("addBreakoutRoom", name || undefined))) {
      setNewRoomName("");
      toast.success(name ? `“${name}” created.` : "Breakout room created.");
      window.setTimeout(refresh, 600);
    }
  }

  function autoAssign() {
    if (requireCall(runJitsiCommand("autoAssignToBreakoutRooms"))) {
      toast.success("Participants were assigned across the open breakout rooms.");
      window.setTimeout(refresh, 600);
    }
  }

  function assignParticipant(participantId: string, roomId: string) {
    if (roomId === MAIN_ROOM_VALUE) {
      const mainRoom = rooms.find((room) => room.isMainRoom);

      if (!mainRoom) {
        toast.error("The main room is not available yet.");
        return;
      }

      requireCall(runJitsiCommand("sendParticipantToRoom", participantId, mainRoom.id));
      return;
    }

    requireCall(runJitsiCommand("sendParticipantToRoom", participantId, roomId));
  }

  function joinRoom(room: BreakoutRoom) {
    requireCall(runJitsiCommand("joinBreakoutRoom", room.id));
  }

  function closeRoom(room: BreakoutRoom) {
    if (requireCall(runJitsiCommand("closeBreakoutRoom", room.id))) {
      toast.success(`Everyone in “${room.name}” was sent back to the main room.`);
    }
  }

  function confirmRemove() {
    const target = removeTarget;
    setRemoveTarget(null);

    if (!target) {
      return;
    }

    if (requireCall(runJitsiCommand("removeBreakoutRoom", target.jid || target.id))) {
      toast.success(`“${target.name}” was removed.`);
      window.setTimeout(refresh, 600);
    }
  }

  function roomOfParticipant(participantId: string) {
    const room = breakoutRooms.find((entry) => entry.participantIds.includes(participantId));
    return room?.id ?? MAIN_ROOM_VALUE;
  }

  return (
    <>
      <Dialog
        onOpenChange={(next: boolean) => {
          if (!next) {
            onClose();
          }
        }}
        open={open}
      >
        <Dialog.Popup size="lg">
          <Dialog.Header>
            <Dialog.Title>Breakout rooms</Dialog.Title>
            <Dialog.Description>
              Split this meeting into smaller rooms. Participants move immediately and
              return to the main room when a breakout closes.
            </Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            {isHost ? (
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-48 flex-1">
                  <Input
                    aria-label="Breakout room name"
                    maxLength={60}
                    onChange={(event) => setNewRoomName(event.target.value)}
                    placeholder="Room name (optional)"
                    value={newRoomName}
                  />
                </div>
                <Button onClick={addRoom} size="md" variant="primary">
                  <Plus className="size-4" />
                  Add room
                </Button>
                <Button
                  appearance="outline"
                  disabled={breakoutRooms.length === 0}
                  onClick={autoAssign}
                  size="md"
                  variant="secondary"
                >
                  <Users className="size-4" />
                  Auto-assign
                </Button>
              </div>
            ) : (
              <p className="text-sm text-secondary-foreground">
                Only the host can open or change breakout rooms.
              </p>
            )}

            <Separator className="my-4" />

            {breakoutRooms.length === 0 ? (
              <p className="py-6 text-center text-sm text-secondary-foreground">
                No breakout rooms are open yet.
              </p>
            ) : (
              <div className="grid gap-2">
                {breakoutRooms.map((room) => (
                  <div
                    className="rounded-xl border border-border-subtle p-3"
                    key={room.id}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="min-w-0 flex-1 truncate text-sm font-semibold" dir="auto">
                        {room.name}
                      </p>
                      <Badge color="secondary" size="sm" variant="soft">
                        {room.participantNames.length} in room
                      </Badge>
                      <Button
                        appearance="outline"
                        onClick={() => joinRoom(room)}
                        size="sm"
                        variant="secondary"
                      >
                        <LogIn className="size-4" />
                        Join
                      </Button>
                      {isHost ? (
                        <>
                          <Button
                            appearance="outline"
                            onClick={() => closeRoom(room)}
                            size="sm"
                            variant="secondary"
                          >
                            Close
                          </Button>
                          <Button
                            appearance="ghost"
                            aria-label={`Remove ${room.name}`}
                            onClick={() => setRemoveTarget(room)}
                            size="icon-sm"
                            variant="destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </>
                      ) : null}
                    </div>
                    {room.participantNames.length > 0 ? (
                      <p
                        className="mt-1.5 truncate text-xs text-muted-foreground"
                        dir="auto"
                      >
                        {room.participantNames.join(", ")}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            {isHost && breakoutRooms.length > 0 && roster.length > 0 ? (
              <>
                <Separator className="my-4" />
                <p className="mb-2 text-sm font-medium">Assign participants</p>
                <div className="grid max-h-56 gap-2 overflow-y-auto">
                  {roster.map((entry) => (
                    <div className="flex items-center gap-3" key={entry.id}>
                      <p className="min-w-0 flex-1 truncate text-sm" dir="auto">
                        {entry.name}
                        {entry.isSelf ? " (You)" : ""}
                      </p>
                      <div className="w-48 shrink-0">
                        <Select
                          onValueChange={(value) => assignParticipant(entry.id, value)}
                          size="sm"
                          value={roomOfParticipant(entry.id)}
                        >
                          <SelectItem value={MAIN_ROOM_VALUE}>Main room</SelectItem>
                          {breakoutRooms.map((room) => (
                            <SelectItem key={room.id} value={room.id}>
                              {room.name}
                            </SelectItem>
                          ))}
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
              Close
            </Dialog.Cancel>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>

      <AlertDialog
        onOpenChange={(next: boolean) => {
          if (!next) {
            setRemoveTarget(null);
          }
        }}
        open={removeTarget !== null}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Remove this breakout room?</AlertDialog.Title>
            <AlertDialog.Description>
              {removeTarget
                ? `“${removeTarget.name}” will be removed and anyone still inside returns to the main room.`
                : ""}
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              appearance="outline"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Keep room
            </AlertDialog.Cancel>
            <AlertDialog.Action
              appearance="solid"
              onClick={confirmRemove}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              Remove
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </>
  );
}
