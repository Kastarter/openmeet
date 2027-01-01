import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useContext } from "react";
import { Alert } from "react-native";
import ConnectScreen from "@/app/connect";
import TeamsScreen from "@/app/teams";
import type { ApiClient, TeamsView } from "@/lib/api";
import { DraftStoreContext, type DraftStore } from "@/lib/chat/drafts";
import { loadStoredUser, saveServerUrl, saveStoredUser } from "@/lib/preferences";
import { SessionCache } from "@/lib/query/session-cache";
import { SessionProvider, useSession } from "@/lib/session";
import { auditAccessibility } from "@/test-utils/a11y";
import { ToastProvider } from "@/ui";

const mockSecure = new Map<string, string>();
const user = { id: "u1", name: "Kai Patel", email: "kai@example.test" };
const mockClient = {
  emailOtp: { sendVerificationOtp: jest.fn(async () => ({ error: null })) },
  getCookie: jest.fn(async () => "session=phone"),
  getSession: jest.fn(async () => ({ data: { user } })),
  signIn: { emailOtp: jest.fn(async () => ({ data: { user } })) },
  signOut: jest.fn(async () => undefined),
};

jest.mock("@/lib/auth-client", () => ({ clearAuthStorage: async () => undefined, createOpenMeetAuthClient: () => mockClient }));
jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({}) }));
jest.mock("expo-image", () => ({ Image: () => null }));
jest.mock("expo-constants", () => ({ __esModule: true, default: { expoConfig: { version: "0.1.0" } } }));
jest.mock("expo-secure-store", () => ({
  deleteItemAsync: async (key: string) => mockSecure.delete(key),
  getItemAsync: async (key: string) => mockSecure.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => mockSecure.set(key, value),
}));

let api: ApiClient;
let cache: QueryClient;
let drafts: DraftStore;
let activeId: string;
const actions: unknown[] = [];
const expiresAt = "2030-01-01T00:00:00Z";

function Routes() {
  const session = useSession();
  cache = useQueryClient();
  drafts = useContext(DraftStoreContext);
  if (session.state.status === "loading") return null;
  if (session.state.status === "signedOut") return <ConnectScreen />;
  api = session.api!;
  return <TeamsScreen />;
}

async function startApp() {
  await render(
    <SessionProvider>
      <SessionCache>
        <ToastProvider><Routes /></ToastProvider>
      </SessionCache>
    </SessionProvider>,
  );
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, status });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSecure.clear();
  activeId = "a";
  actions.length = 0;
  jest.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const path = new URL(String(input)).pathname;
    if (path === "/api/health") return json({ service: "openmeet", signIn: { emailOtp: true, password: false, providers: [], teams: true } });
    if (path !== "/api/teams") return json({}, 401);
    const headers = init?.headers as Record<string, string>;
    if (headers["x-openmeet-workspace"] && headers["x-openmeet-workspace"] !== activeId) return json({}, 401);
    if (init?.method === "POST") {
      const body = JSON.parse(String(init.body));
      actions.push(body);
      if (body.action === "switch") activeId = body.teamId;
      return json({ activeId, emailed: true });
    }
    const view: TeamsView = {
      activeId,
      invitations: [{ id: "i1", name: "Research", expiresAt }],
      sent: activeId === "a" ? [{ id: "i2", email: "casey@example.test", expiresAt }] : [],
      teams: [{ id: "a", name: "Design", role: "admin" }, { id: "b", name: "Engineering", role: "member" }],
    };
    return json(view);
  });
});
afterEach(() => jest.restoreAllMocks());

async function press(label: string) {
  await fireEvent.press(await screen.findByRole("button", { name: label }));
}

it("signs in by code, checks admin actions and isolates a pending response across a team switch", async () => {
  await startApp();
  await fireEvent.changeText(await screen.findByLabelText("Server address"), "meet.example.test");
  await press("Continue");
  await fireEvent.changeText(await screen.findByLabelText("Work email"), "Kai@example.test");
  await fireEvent.changeText(screen.getByLabelText("Your name"), "Kai Patel");
  expect(screen.queryByLabelText("Password")).toBeNull();
  expect(auditAccessibility()).toEqual([]);
  await press("Email me a code");
  expect(mockClient.emailOtp.sendVerificationOtp).toHaveBeenCalledWith({ email: user.email, type: "sign-in" });
  await fireEvent.changeText(await screen.findByLabelText("Sign-in code"), "1234");
  await press("Verify and sign in");
  expect(mockClient.signIn.emailOtp).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText("Sign-in code"), "1234 5678");
  await press("Verify and sign in");
  expect(mockClient.signIn.emailOtp).toHaveBeenCalledWith({ email: user.email, name: user.name, otp: "12345678" });
  await screen.findByText("Invite to Design");
  expect(auditAccessibility()).toEqual([]);

  await fireEvent.changeText(screen.getByLabelText("Work email"), "member@example.test");
  await press("Send invitation");
  await waitFor(() => expect(actions).toContainEqual({ activeId: "a", action: "invite", email: "member@example.test" }));
  const confirm = jest.spyOn(Alert, "alert").mockImplementation((_title, _message, buttons) => buttons?.[1]?.onPress?.());
  await press("Revoke invitation to casey@example.test");
  expect(confirm).toHaveBeenCalled();
  await waitFor(() => expect(actions).toContainEqual({ activeId: "a", action: "revoke", invitationId: "i2" }));

  const firstApi = api;
  const firstCache = cache;
  firstCache.setQueryData(["private"], "Design only");
  drafts.set("room:same", "private draft");
  await press("Switch to Engineering");
  await waitFor(async () => expect((await loadStoredUser())?.workspaceId).toBe("b"));
  await screen.findByRole("button", { name: "Switch to Design" });
  expect(actions).toContainEqual({ activeId: "a", action: "switch", teamId: "b" });
  expect(screen.queryByText("Send invitation")).toBeNull();
  expect(cache).not.toBe(firstCache);
  expect(cache.getQueryData(["private"])).toBeUndefined();
  expect(drafts.get("room:same")).toBeUndefined();
  expect(await firstApi.authHeaders()).toEqual({});
  await act(async () => {
    await expect(firstApi.get("/api/expired")).rejects.toMatchObject({ status: 401 });
  });
  expect((await loadStoredUser())?.workspaceId).toBe("b");
  expect(await api.authHeaders()).toMatchObject({ "x-openmeet-workspace": "b" });
  expect(auditAccessibility()).toEqual([]);
});

it("reconciles an interrupted switch on cold start and clears an expired session", async () => {
  await AsyncStorage.setItem("openmeet-install-marker", "1");
  await saveServerUrl("https://meet.example.test");
  await saveStoredUser({ ...user, workspaceId: "a" });
  activeId = "b";
  await startApp();
  await screen.findByRole("button", { name: "Switch to Design" });
  expect((await loadStoredUser())?.workspaceId).toBe("b");
  await press("Join Research");
  await waitFor(() => expect(actions).toContainEqual({ activeId: "b", action: "accept", invitationId: "i1" }));
  await act(async () => {
    await expect(api.get("/api/expired")).rejects.toMatchObject({ status: 401 });
  });
  await screen.findByText("Your session ended. Sign in again to continue.");
  expect(await loadStoredUser()).toBeNull();
});
