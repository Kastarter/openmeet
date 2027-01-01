/** The account and team a shared portal form was rendered for. */
export interface WorkspaceExpectation {
  accountId: string;
  organizationId: string;
}

/**
 * Pin a same-origin API request to the account and team that rendered this
 * page. In particular, another tab may switch teams between typing and Save.
 * Read from the page, never from a cookie or shared storage that changed too.
 * Standalone meeting pages have their own server-checked room scope.
 */
export function workspaceFetch(path: string, init?: RequestInit) {
  const shell = typeof document !== "undefined" && path.startsWith("/api/")
    ? document.querySelector<HTMLElement>("[data-openmeet-workspace]")
    : null;
  if (!shell) return fetch(path, init);

  const headers = new Headers(init?.headers);
  headers.set("x-openmeet-workspace", shell.dataset.openmeetWorkspace ?? "");
  headers.set("x-openmeet-account", shell.dataset.openmeetAccount ?? "");
  return fetch(path, { ...init, headers, mode: "same-origin" });
}
