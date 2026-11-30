// next/headers and next/server: only server modules import these, and the demo
// never runs them. Any call is a bug in a wrapper, so fail loudly.
function serverOnly(name: string): never {
  throw new Error(`${name} is not available in the demo build.`);
}
export const headers = () => serverOnly("headers()");
export const cookies = () => serverOnly("cookies()");
export const after = (task: () => unknown) => void task;
export const connection = async () => undefined;
export class NextResponse extends Response {}
