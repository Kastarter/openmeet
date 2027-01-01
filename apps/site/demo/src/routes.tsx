// The demo's route table: the same paths as apps/web/app. Each page module in
// src/pages is a thin client wrapper that does what the server page.tsx does
// (read data, pick props) from the mock store, then renders the real shell.
// Pages load lazily, so each section is its own chunk.

import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export interface PageProps {
  params: Record<string, string>;
  searchParams: URLSearchParams;
}

export interface DemoRoute {
  /** "portal" pages render inside AppLayout, like app/(portal)/layout.tsx. */
  layout: "portal" | "bare";
  path: string;
  page: LazyExoticComponent<ComponentType<PageProps>>;
}

const page = (loader: () => Promise<{ default: ComponentType<PageProps> }>) => lazy(loader);

export const routes: DemoRoute[] = [
  { layout: "portal", page: page(() => import("./pages/home")), path: "/" },
  { layout: "portal", page: page(() => import("./pages/chat")), path: "/chat" },
  { layout: "portal", page: page(() => import("./pages/chat")), path: "/messages" },
  { layout: "portal", page: page(() => import("./pages/calendar")), path: "/calendar" },
  { layout: "portal", page: page(() => import("./pages/meetings")), path: "/meetings" },
  { layout: "portal", page: page(() => import("./pages/notes")), path: "/notes" },
  { layout: "portal", page: page(() => import("./pages/spaces")), path: "/spaces" },
  { layout: "portal", page: page(() => import("./pages/notifications")), path: "/notifications" },
  { layout: "portal", page: page(() => import("./pages/updates")), path: "/updates" },
  { layout: "portal", page: page(() => import("./pages/todos")), path: "/todos" },
  { layout: "portal", page: page(() => import("./pages/recordings")), path: "/recordings" },
  { layout: "portal", page: page(() => import("./pages/webinars")), path: "/webinars" },
  { layout: "portal", page: page(() => import("./pages/contacts")), path: "/contacts" },
  { layout: "portal", page: page(() => import("./pages/profile")), path: "/profile" },
  { layout: "portal", page: page(() => import("./pages/settings")), path: "/settings" },
  { layout: "portal", page: page(() => import("./pages/settings-agents")), path: "/settings/agents" },
  { layout: "portal", page: page(() => import("./pages/agents")), path: "/agents" },
  { layout: "portal", page: page(() => import("./pages/agents-new")), path: "/agents/new" },
  { layout: "portal", page: page(() => import("./pages/agent")), path: "/agents/:agentId" },
  { layout: "portal", page: page(() => import("./pages/admin")), path: "/admin" },
  { layout: "portal", page: page(() => import("./pages/teams")), path: "/teams" },
  { layout: "bare", page: page(() => import("./pages/meeting-room")), path: "/m/:slug" },
  { layout: "bare", page: page(() => import("./pages/meeting-notes")), path: "/m/:slug/notes" },
  { layout: "bare", page: page(() => import("./pages/space")), path: "/m/:slug/space" },
  { layout: "bare", page: page(() => import("./pages/webinar-live")), path: "/webinar/live" },
  { layout: "bare", page: page(() => import("./pages/support")), path: "/support" },
];

export function matchPath(pathname: string) {
  for (const route of routes) {
    const keys: string[] = [];
    const pattern = new RegExp(
      `^${route.path
        .split("/")
        .map((segment) => {
          if (segment.startsWith(":")) {
            keys.push(segment.slice(1));
            return "([^/]+)";
          }
          return segment;
        })
        .join("/")}/?$`,
    );
    const match = pattern.exec(pathname);
    if (!match) continue;
    const params: Record<string, string> = {};
    keys.forEach((key, index) => {
      params[key] = decodeURIComponent(match[index + 1]);
    });
    return { params, route };
  }
  return null;
}
