import { render } from "@testing-library/react-native";
import { Keyboard, ScrollView } from "react-native";

import ConnectScreen from "@/app/connect";

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("expo-router", () => ({ router: { replace: jest.fn() }, useLocalSearchParams: () => ({}) }));
jest.mock("@/lib/session", () => ({
  useSession: () => ({
    connect: jest.fn(),
    lastEmail: null,
    serverUrl: "https://meet.example.com",
    signInMethods: { password: true, providers: [] },
    signInWithPassword: jest.fn(),
    signInWithProvider: jest.fn(),
    state: { status: "signedOut" },
  }),
}));

// The sign-in form is taller than the space above the keyboard: the Sign in
// button sat under the keyboard and its Passwords bar, so a tap after typing
// the password hit the keyboard instead. The form scrolls its end into view.
it("scrolls the sign-in button into view when the keyboard opens", async () => {
  const listeners: Record<string, () => void> = {};
  const add = jest.spyOn(Keyboard, "addListener").mockImplementation(((event: string, listener: () => void) => {
    listeners[event] = listener;
    return { remove: jest.fn() };
  }) as never);
  const scrollToEnd = jest.spyOn(ScrollView.prototype, "scrollToEnd").mockImplementation(() => undefined);

  await render(<ConnectScreen />);
  expect(listeners.keyboardDidShow).toBeDefined();
  listeners.keyboardDidShow?.();
  expect(scrollToEnd).toHaveBeenCalledWith({ animated: true });

  add.mockRestore();
  scrollToEnd.mockRestore();
});
