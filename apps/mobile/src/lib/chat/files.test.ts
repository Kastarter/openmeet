import { File } from "expo-file-system";
import { clearChatDownloads, downloadChatFile } from "./files";

const mockDelete = jest.fn();

jest.mock("expo-sharing", () => ({}));
jest.mock("expo-file-system", () => ({
  Directory: class {
    exists = true;
    delete = mockDelete;
    create = jest.fn();
    constructor(...paths: string[]) {
      Object.assign(this, { path: paths.join("/") });
    }
  },
  File: class {
    static downloadFileAsync: jest.Mock<Promise<unknown>, [string, unknown]> = jest.fn(async (_url: string, file: unknown) => file);
    exists = true;
    size = 100;
    constructor(folder: { path: string }, name: string) {
      Object.assign(this, { name, uri: folder.path + "/" + name });
    }
  },
  Paths: { cache: "cache" },
}));

const url = "/api/messaging/rooms/r/messages/m/files/f";
const baseUrl = "https://meet.example.test";

beforeEach(() => jest.clearAllMocks());

it("authorizes every preview, even with a matching file id, and keeps user text out of the directory path", async () => {
  const headers = { cookie: "auth", "x-openmeet-workspace": "current" };
  const api = { authHeaders: async () => headers, baseUrl };
  const first = await downloadChatFile(api, url, "report.pdf");
  const second = await downloadChatFile(api, url, "report.pdf");
  expect(first.uri).not.toEqual(second.uri);
  expect(File.downloadFileAsync).toHaveBeenCalledTimes(2);
  expect(File.downloadFileAsync).toHaveBeenCalledWith(baseUrl + url, first, expect.objectContaining({ headers }));
  const unsafe = await downloadChatFile(api, url, "..");
  expect(unsafe.name).toBe("file");
  await expect(downloadChatFile(api, "https://other.test/file", "report.pdf")).rejects.toThrow(/server/);
  expect(File.downloadFileAsync).toHaveBeenCalledTimes(3);
  clearChatDownloads();
  expect(mockDelete).toHaveBeenCalledTimes(1);
});

it("discards a preview when the session changes during download", async () => {
  const authHeaders = jest.fn().mockResolvedValueOnce({ cookie: "auth" }).mockResolvedValue({});
  const api = { authHeaders, baseUrl };
  await expect(downloadChatFile(api, url, "file.pdf")).rejects.toThrow(/session changed/);
  expect(mockDelete).toHaveBeenCalledTimes(1);
  await expect(downloadChatFile(api, url, "file.pdf")).rejects.toThrow(/Sign in/);
  expect(File.downloadFileAsync).toHaveBeenCalledTimes(1);
});
