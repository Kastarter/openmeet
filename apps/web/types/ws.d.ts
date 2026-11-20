declare module "ws" {
  export type RawData = Buffer | ArrayBuffer | Buffer[];

  export default class WebSocket {
    constructor(address: string | URL);

    close(): void;
    on(event: "open", listener: () => void): this;
    on(event: "message", listener: (data: RawData) => void): this;
    on(event: "error", listener: (error: Error) => void): this;
    on(event: "close", listener: () => void): this;
    send(data: string): void;
  }
}
