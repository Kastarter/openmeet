import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import type { ReactNode } from "react";
import type { Message } from "../api/types";
import { failPending, type RoomMessages } from "../chat/message-cache";
import { queryKeys } from "../query/keys";
import { fetchOlderMessages, trimRoomCache, useSendMessage } from "./rooms";

const posts: { text: string; resolve: (message: Message) => void; reject: (error: Error) => void }[] = [];
let inFlight = 0;
let maxInFlight = 0;

const mockApi = {
  authHeaders: async () => ({}),
  baseUrl: "http://localhost:3061",
  get: jest.fn(),
  post: jest.fn((_path: string, body: { text: string }) => {
    inFlight += 1;
    maxInFlight = Math.max(maxInFlight, inFlight);
    return new Promise((resolve, reject) => {
      posts.push({
        reject: (error) => {
          inFlight -= 1;
          reject(error);
        },
        resolve: (message) => {
          inFlight -= 1;
          resolve({ data: { message } });
        },
        text: body.text,
      });
    });
  }),
};

jest.mock("../session", () => ({ useApi: () => mockApi }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() } }));

function serverMessage(index: number, text: string): Message {
  return {
    editedAt: null,
    files: [],
    id: `s${index}`,
    reactions: {},
    replyCount: 0,
    roomId: "R1",
    sender: { id: "self", name: "Stress Tester", username: "stress" },
    sentAt: new Date(Date.UTC(2026, 10, 29, 10, 0, index)).toISOString(),
    system: null,
    text,
    threadId: null,
  };
}

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity, retry: false }, queries: { gcTime: Infinity, retry: false } } });
  queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages("R1"), { hasMore: false, messages: [] });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  return { queryClient, wrapper };
}

const flush = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

beforeEach(() => {
  posts.length = 0;
  inFlight = 0;
  maxInFlight = 0;
});

describe("useSendMessage", () => {
  it("sends a burst of 50 one at a time, in order, with no duplicates", async () => {
    const { queryClient, wrapper } = setup();
    const { result } = await renderHook(() => useSendMessage("R1"), { wrapper });
    await act(async () => {
      for (let i = 0; i < 50; i += 1) result.current.send(`burst ${i}`);
    });
    await flush();
    const cached = () => queryClient.getQueryData<RoomMessages>(queryKeys.rooms.messages("R1"))!.messages;
    expect(cached()).toHaveLength(50);
    for (let i = 0; i < 50; i += 1) {
      expect(posts).toHaveLength(i + 1);
      expect(posts[i]!.text).toBe(`burst ${i}`);
      await act(async () => posts[i]!.resolve(serverMessage(i, `burst ${i}`)));
      await flush();
    }
    expect(maxInFlight).toBe(1);
    expect(cached().map((message) => message.id)).toEqual(Array.from({ length: 50 }, (_, i) => `s${49 - i}`));
  });

  it("ignores a retry while the same send is still queued", async () => {
    const { queryClient, wrapper } = setup();
    const { result } = await renderHook(() => useSendMessage("R1"), { wrapper });
    await act(async () => result.current.send("first"));
    await act(async () => result.current.send("second"));
    await flush();
    const key = queryKeys.rooms.messages("R1");
    // "second" waits behind "first"; the screen may show it as failed after 30 s.
    const second = queryClient.getQueryData<RoomMessages>(key)!.messages.find((message) => message.text === "second")!;
    queryClient.setQueryData<RoomMessages>(key, (current) => failPending(current, second.local!.clientId));
    const stale = queryClient.getQueryData<RoomMessages>(key)!.messages.find((message) => message.text === "second")!;
    await act(async () => result.current.retry(stale));
    await act(async () => posts[0]!.resolve(serverMessage(1, "first")));
    await flush();
    await act(async () => posts[1]!.resolve(serverMessage(2, "second")));
    await flush();
    expect(posts.map((post) => post.text)).toEqual(["first", "second"]);
    expect(queryClient.getQueryData<RoomMessages>(key)!.messages.map((message) => message.id)).toEqual(["s2", "s1"]);
  });
});

describe("trimRoomCache", () => {
  it("drops older pages from memory when the room is left", () => {
    const { queryClient } = setup();
    const messages = Array.from({ length: 600 }, (_, i) => serverMessage(600 - i, `m${i}`));
    queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages("R1"), { hasMore: false, messages });
    trimRoomCache(queryClient, "R1");
    const room = queryClient.getQueryData<RoomMessages>(queryKeys.rooms.messages("R1"))!;
    expect(room.messages).toHaveLength(150);
    expect(room.messages[0]!.id).toBe("s600");
    expect(room.hasMore).toBe(true);
  });
});

describe("fetchOlderMessages", () => {
  it("keeps reading past pages that hold only thread replies (nothing to show)", async () => {
    const { queryClient } = setup();
    const newest = Array.from({ length: 50 }, (_, i) => serverMessage(1000 - i, "visible"));
    queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages("R1"), { hasMore: true, messages: newest });
    const reply = (index: number) => ({ ...serverMessage(index, "reply"), threadId: "T1" });
    const pages = [
      Array.from({ length: 50 }, (_, i) => reply(900 - i)),
      Array.from({ length: 50 }, (_, i) => reply(850 - i)),
      Array.from({ length: 50 }, (_, i) => serverMessage(800 - i, "visible")),
    ];
    const offsets: number[] = [];
    mockApi.get.mockImplementation(async (path: string) => {
      offsets.push(Number(/offset=(\d+)/.exec(path)?.[1]));
      return { data: { hasMore: true, messages: pages[offsets.length - 1] ?? [] } };
    });
    await expect(fetchOlderMessages(mockApi as never, queryClient, "R1")).resolves.toBe(true);
    expect(offsets).toEqual([50, 100, 150]);
    expect(queryClient.getQueryData<RoomMessages>(queryKeys.rooms.messages("R1"))!.messages).toHaveLength(200);
  });
});

