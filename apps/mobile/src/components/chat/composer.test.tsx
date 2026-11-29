import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { drafts } from "@/lib/chat/drafts";
import { Composer } from "./composer";

const mockTyping = { stop: jest.fn(), typed: jest.fn() };
const mockOmar = { id: "u1", kind: "person" as const, name: "Omar Haddad", username: "om_omar_ce9aadfbae" };

jest.mock("@/lib/queries/chat", () => ({
  useMentionCandidates: (_roomId: string, query: string | null) => (query !== null && "omar haddad".includes(query.toLowerCase()) ? [mockOmar] : []),
  useTypingSignal: () => mockTyping,
}));
jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
// The bottom sheet pulls in gesture-handler's UI runtime, which Jest has no use for here.
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("@/ui", () => {
  const actual = jest.requireActual("@/ui");
  return { ...actual, useMenu: () => ({ open: jest.fn() }) };
});

function setup(overrides: Partial<Parameters<typeof Composer>[0]> = {}) {
  const props = {
    draftKey: `room:test-${Math.random()}`,
    editing: null,
    onAttach: jest.fn(),
    onCancelEdit: jest.fn(),
    onSaveEdit: jest.fn(),
    onSend: jest.fn(),
    placeholder: "Message Omar",
    roomId: "r1",
    ...overrides,
  };
  return props;
}

async function type(text: string) {
  const input = screen.getByLabelText("Message");
  await fireEvent(input, "focus");
  await fireEvent.changeText(input, text);
  await fireEvent(input, "selectionChange", { nativeEvent: { selection: { end: text.length, start: text.length } } });
}

describe("Composer", () => {
  it("suggests people for @ and sends their username", async () => {
    const props = setup();
    await render(<Composer {...props} />);
    await type("hi @om");
    await fireEvent.press(screen.getByLabelText("Mention Omar Haddad"));
    expect(screen.getByLabelText("Message").props.value).toBe("hi @Omar Haddad ");
    await fireEvent.changeText(screen.getByLabelText("Message"), "hi @Omar Haddad can you check?");
    await fireEvent.press(screen.getByLabelText("Send"));
    expect(props.onSend).toHaveBeenCalledWith("hi @om_omar_ce9aadfbae can you check?");
    expect(screen.getByLabelText("Message").props.value).toBe("");
  });

  it("keeps the draft per conversation", async () => {
    const props = setup({ draftKey: "room:draft-test" });
    const first = await render(<Composer {...props} />);
    await type("unsent words");
    expect(drafts.get("room:draft-test")?.text).toBe("unsent words");
    await first.unmount();
    await render(<Composer {...props} />);
    expect(screen.getByLabelText("Message").props.value).toBe("unsent words");
  });

  it("edits a message with mentions shown as names and saves usernames", async () => {
    const message = {
      editedAt: null,
      files: [],
      id: "m1",
      reactions: {},
      replyCount: 0,
      roomId: "r1",
      sender: { id: "me", name: "Maya", username: "om_maya_1" },
      sentAt: "2026-11-29T10:00:00Z",
      system: null,
      text: "ping @om_omar_ce9aadfbae",
      threadId: null,
    };
    const props = setup();
    await render(<Composer {...props} editing={message} />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 80));
    });
    const input = screen.getByLabelText("Edit message");
    expect(input.props.value).toBe("ping @Omar");
    await fireEvent.changeText(input, "ping @Omar again");
    await fireEvent.press(screen.getByLabelText("Save edit"));
    expect(props.onSaveEdit).toHaveBeenCalledWith(message, "ping @om_omar_ce9aadfbae again");
  });

  it("does not send whitespace", async () => {
    const props = setup();
    await render(<Composer {...props} />);
    await type("   ");
    await fireEvent.press(screen.getByLabelText("Send"));
    expect(props.onSend).not.toHaveBeenCalled();
  });
});
