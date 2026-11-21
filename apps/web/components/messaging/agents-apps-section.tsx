"use client";

import { ChatNavEmpty, ChatNavItem, ChatNavSection } from "@openmeet/ui";
import type { ReactNode } from "react";

/**
 * Extension point for agents and apps in the chat sidebar. A later change
 * registers entries here (for example connected agents from the agent
 * gateway); until then the section shows an empty state.
 */
export interface ChatAppEntry {
  /** Stable id, used as the React key and for the active state. */
  id: string;
  label: string;
  icon?: ReactNode;
  unread?: number;
  onSelect: () => void;
}

export interface AgentsAppsSectionProps {
  entries: readonly ChatAppEntry[];
  activeId?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  labels: { empty: string; title: string };
}

export function AgentsAppsSection({
  activeId,
  entries,
  labels,
  onOpenChange,
  open,
}: AgentsAppsSectionProps) {
  return (
    <ChatNavSection onOpenChange={onOpenChange} open={open} title={labels.title}>
      {entries.length ? (
        entries.map((entry) => (
          <ChatNavItem
            active={entry.id === activeId}
            count={entry.unread}
            icon={entry.icon}
            key={entry.id}
            label={entry.label}
            onClick={entry.onSelect}
            unread={Boolean(entry.unread)}
          />
        ))
      ) : (
        <ChatNavEmpty>{labels.empty}</ChatNavEmpty>
      )}
    </ChatNavSection>
  );
}
