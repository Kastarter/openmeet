"use client";

import { Button, Dialog, Input, toast } from "@openmeet/ui";
import { Check, Hash, Lock, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { agentsApi } from "@/components/agents/agents-api";
import type { AgentDetailDto } from "@/lib/agents/catalog";
import type { MessagingRoomDto } from "@/lib/messaging/contracts";

interface AddToConversationDialogProps {
  agent: { id: string; installs: Array<{ roomId: string }>; name: string };
  onInstalled?: (agent: AgentDetailDto) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

/** Picks a joined channel or group and adds the agent to it. */
export function AddToConversationDialog({ agent, onInstalled, onOpenChange, open }: AddToConversationDialogProps) {
  const [rooms, setRooms] = useState<MessagingRoomDto[] | null>(null);
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [installed, setInstalled] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) return;
    setInstalled(new Set(agent.installs.map((install) => install.roomId)));
    let cancelled = false;
    void fetch("/api/messaging/rooms")
      .then((response) => response.json())
      .then((payload: { data?: { rooms: MessagingRoomDto[] } }) => {
        if (!cancelled) setRooms(payload.data?.rooms ?? []);
      })
      .catch(() => !cancelled && setRooms([]));
    return () => {
      cancelled = true;
    };
  }, [agent.installs, open]);

  const candidates = useMemo(
    () =>
      (rooms ?? [])
        .filter((room) => room.kind === "channel" || room.kind === "group")
        .filter((room) => room.displayName.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),
    [query, rooms],
  );

  const add = async (room: MessagingRoomDto) => {
    setPendingId(room.id);
    try {
      const result = await agentsApi.install(agent.id, room.id);
      setInstalled((current) => new Set(current).add(room.id));
      onInstalled?.(result.agent);
      toast.success(`${agent.name} added to ${room.kind === "channel" ? "#" : ""}${room.displayName}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add the agent.");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <Dialog.Popup layout="sectioned" size="form">
        <Dialog.Header>
          <Dialog.HeaderContent>
            <Dialog.Title>Add {agent.name} to a conversation</Dialog.Title>
            <Dialog.Description>
              Anyone in the conversation can @mention the agent. It answers with what the person who asked can see.
            </Dialog.Description>
          </Dialog.HeaderContent>
        </Dialog.Header>
        <Dialog.Body>
          <div className="flex flex-col gap-3">
            <Input
              aria-label="Search channels"
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search channels and groups"
              startIcon={<Search />}
              value={query}
            />
            {rooms === null ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Loading conversations…</p>
            ) : candidates.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No channels or groups found. Join a channel first.
              </p>
            ) : (
              <ul className="flex flex-col">
                {candidates.map((room) => {
                  const done = installed.has(room.id);
                  return (
                    <li className="flex min-h-12 items-center gap-3 border-b border-border-subtle last:border-b-0" key={room.id}>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
                        {room.kind === "channel" ? <Hash className="size-4" /> : <Lock className="size-4" />}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{room.displayName}</span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-sm text-success">
                          <Check aria-hidden="true" className="size-4" />
                          Added
                        </span>
                      ) : (
                        <Button
                          appearance="outline"
                          className="min-h-9"
                          loading={pendingId === room.id}
                          onClick={() => void add(room)}
                          size="sm"
                          variant="secondary"
                        >
                          Add
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Dialog.Body>
        <Dialog.Footer layout="horizontal">
          <Button onClick={() => onOpenChange(false)} variant="secondary">
            Done
          </Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}
