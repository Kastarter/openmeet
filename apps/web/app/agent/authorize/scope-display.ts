import {
  Bell,
  Bot,
  CalendarClock,
  CalendarPlus,
  CalendarRange,
  FileText,
  ListChecks,
  ListTodo,
  MessageSquare,
  RefreshCw,
  Send,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { AgentScope } from "@/lib/agent-gateway/scopes";

/** How a scope reads on the consent screen: plain words, grouped by area. */
export interface ScopeDisplay {
  description: string;
  group: ScopeGroup;
  icon: LucideIcon;
  label: string;
  /** Can create, change, delete or send something. */
  write: boolean;
}

export type ScopeGroup = "Calendar" | "Meetings and notes" | "Chat" | "People" | "Agent" | "Access";

export const SCOPE_GROUP_ORDER: ScopeGroup[] = ["Calendar", "Meetings and notes", "Chat", "People", "Agent", "Access"];

export const SCOPE_DISPLAY: Record<AgentScope, ScopeDisplay> = {
  "action-items:read": {
    description: "Follow-ups assigned to you from your meetings.",
    group: "Meetings and notes",
    icon: ListTodo,
    label: "See your action items",
    write: false,
  },
  "action-items:write": {
    description: "Add follow-ups to meetings and mark yours done.",
    group: "Meetings and notes",
    icon: ListChecks,
    label: "Update action items",
    write: true,
  },
  "agent-conversations:read": {
    description: "Messages in conversations the agent was added to.",
    group: "Agent",
    icon: Bot,
    label: "Read the agent's conversations",
    write: false,
  },
  "agent-conversations:write": {
    description: "Reply as the agent where it was added.",
    group: "Agent",
    icon: Bot,
    label: "Post as the agent",
    write: true,
  },
  "availability:read": {
    description: "Busy times for you and colleagues, never event details.",
    group: "Calendar",
    icon: CalendarClock,
    label: "See when people are free",
    write: false,
  },
  "calendar:write": {
    description: "Create, change, delete and answer events as you.",
    group: "Calendar",
    icon: CalendarRange,
    label: "Manage your calendar",
    write: true,
  },
  "meetings:read": {
    description: "Meetings you organize or were invited to.",
    group: "Meetings and notes",
    icon: Video,
    label: "See your meetings",
    write: false,
  },
  "meetings:write": {
    description: "Schedule meetings with a video room and invite people.",
    group: "Calendar",
    icon: CalendarPlus,
    label: "Book meetings",
    write: true,
  },
  "messages:read": {
    description: "Channels and direct messages you have joined.",
    group: "Chat",
    icon: MessageSquare,
    label: "Search your chats",
    write: false,
  },
  "messages:write": {
    description: "Post in your channels, start direct messages and create channels.",
    group: "Chat",
    icon: Send,
    label: "Send messages",
    write: true,
  },
  "notes:read": {
    description: "AI notes and transcripts of meetings you can open.",
    group: "Meetings and notes",
    icon: FileText,
    label: "Read meeting notes",
    write: false,
  },
  "notifications:read": {
    description: "Your own OpenMeet notifications.",
    group: "People",
    icon: Bell,
    label: "See your notifications",
    write: false,
  },
  offline_access: {
    description: "Keeps working without asking you again every hour.",
    group: "Access",
    icon: RefreshCw,
    label: "Stay connected",
    write: false,
  },
  "people:read": {
    description: "Names and emails of people in your organization.",
    group: "People",
    icon: Users,
    label: "See your colleagues",
    write: false,
  },
};
