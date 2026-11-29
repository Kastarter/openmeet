import { isMailtoUrl, isWebUrl, serverUrl } from "./urls";

describe("isWebUrl", () => {
  it("allows http and https only", () => {
    expect(isWebUrl("https://openmeet.io/docs")).toBe(true);
    expect(isWebUrl("http://localhost:3001/m/abc")).toBe(true);
    for (const url of ["javascript:alert(1)", "file:///etc/passwd", "intent://scan#Intent;end", "tel:123", "openmeet://room/x", "data:text/html,hi", "", "https://", "/relative"]) {
      expect(isWebUrl(url)).toBe(false);
    }
    expect(isWebUrl(undefined)).toBe(false);
  });

  it("recognises mailto", () => {
    expect(isMailtoUrl("mailto:sam@example.com")).toBe(true);
    expect(isMailtoUrl("mailto:")).toBe(false);
    expect(isMailtoUrl("https://x")).toBe(false);
  });
});

describe("serverUrl", () => {
  const base = "http://localhost:3061";

  it("resolves root-relative paths on the server", () => {
    expect(serverUrl(base, "/api/profile/avatar?v=2")).toBe("http://localhost:3061/api/profile/avatar?v=2");
    expect(serverUrl("https://meet.example.com/", "/m/abc")).toBe("https://meet.example.com/m/abc");
  });

  it("accepts absolute URLs on the same origin only", () => {
    expect(serverUrl(base, "http://localhost:3061/api/x")).toBe("http://localhost:3061/api/x");
    expect(serverUrl(base, "http://localhost:3062/api/x")).toBeNull();
    expect(serverUrl(base, "https://localhost:3061/api/x")).toBeNull();
    expect(serverUrl(base, "https://evil.example/api/x")).toBeNull();
  });

  it("rejects paths that would change the host", () => {
    expect(serverUrl(base, "//evil.example/api/x")).toBeNull();
    expect(serverUrl(base, "/\\evil.example/api/x")).toBeNull();
    expect(serverUrl(base, "@evil.example/api/x")).toBeNull();
    expect(serverUrl(base, "evil.example/api/x")).toBeNull();
    expect(serverUrl(base, "")).toBeNull();
    expect(serverUrl(base, null)).toBeNull();
  });
});
