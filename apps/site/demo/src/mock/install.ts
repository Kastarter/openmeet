// Browser patches that keep the demo off the network and away from devices.
// Installed once, before the app renders (see main.tsx).
//
// - fetch, XMLHttpRequest and navigator.sendBeacon to /api/* go to the mock
//   API (http.ts). Same-origin static files pass through. Anything else is
//   refused, so the demo never calls a real endpoint.
// - EventSource is the in-memory DemoEventSource; WebSocket never connects.
// - <img>/<video>/<audio>/<source> URLs under /api/ are swapped for what
//   `assetUrl()` returns (generated images, bundled sample files, or an
//   empty URL so avatars fall back to initials) before the browser loads them.
// - Camera, microphone, screen share and notification permission are never
//   requested.
// - Links and window.open to app paths stay inside the hash router.

import { handleRequest } from "./http";
import { DemoEventSource } from "./events";
import { navigate, toAppPath } from "../router";
import { notAvailable } from "./not-available";

type AssetResolver = (url: URL) => string | null | undefined;
const assetResolvers: { pattern: RegExp; resolve: AssetResolver }[] = [];

/** Registers how media URLs under a path resolve (e.g. chat file thumbnails). */
export function asset(pattern: RegExp, resolve: AssetResolver) {
  assetResolvers.unshift({ pattern, resolve });
}

/** An image URL that fails to load, so avatar components show initials. */
const BROKEN_IMAGE = "data:image/gif;base64,";

export function resolveAssetUrl(raw: string): string {
  if (!raw) return raw;
  let url: URL;
  try {
    url = new URL(raw, window.location.href);
  } catch {
    return raw;
  }
  if (url.origin !== window.location.origin || !url.pathname.startsWith("/api/")) return raw;
  for (const entry of assetResolvers) {
    if (entry.pattern.test(url.pathname)) {
      const resolved = entry.resolve(url);
      if (resolved) return resolved;
    }
  }
  return BROKEN_IMAGE;
}

export const blockedRequests: string[] = [];

function isMockApi(url: URL) {
  return url.origin === window.location.origin && url.pathname.startsWith("/api/");
}

function simulatedLatency() {
  return new Promise((resolve) => setTimeout(resolve, 25 + Math.random() * 45));
}

function installFetch() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request && !init ? input : new Request(input, init);
    const url = new URL(request.url);
    if (isMockApi(url)) {
      await simulatedLatency();
      if (request.signal?.aborted) throw new DOMException("The operation was aborted.", "AbortError");
      return handleRequest(request);
    }
    if (url.origin === window.location.origin) return realFetch(request);
    blockedRequests.push(url.toString());
    throw new TypeError("Network requests are disabled in the demo.");
  };
}

/** XMLHttpRequest for /api/* uploads: answers from the mock with progress events. */
function installXhr() {
  const RealXhr = window.XMLHttpRequest;
  class DemoXhr extends EventTarget {
    static readonly UNSENT = 0;
    static readonly OPENED = 1;
    static readonly HEADERS_RECEIVED = 2;
    static readonly LOADING = 3;
    static readonly DONE = 4;
    readyState = 0;
    response: unknown = null;
    responseText = "";
    responseType: XMLHttpRequestResponseType = "";
    status = 0;
    statusText = "";
    timeout = 0;
    withCredentials = false;
    upload = new EventTarget() as XMLHttpRequestUpload;
    onload: ((event: ProgressEvent) => void) | null = null;
    onerror: ((event: ProgressEvent) => void) | null = null;
    onabort: ((event: ProgressEvent) => void) | null = null;
    onloadend: ((event: ProgressEvent) => void) | null = null;
    onreadystatechange: ((event: Event) => void) | null = null;
    ontimeout: ((event: ProgressEvent) => void) | null = null;
    private method = "GET";
    private url = "";
    private headers = new Headers();
    private real: XMLHttpRequest | null = null;
    private aborted = false;
    private responseHeaders = new Headers();

    open(method: string, url: string | URL) {
      this.method = method;
      this.url = new URL(String(url), window.location.href).toString();
      if (!isMockApi(new URL(this.url))) {
        this.real = new RealXhr();
        this.real.open(method, this.url);
        return;
      }
      this.readyState = 1;
    }

    setRequestHeader(name: string, value: string) {
      if (this.real) this.real.setRequestHeader(name, value);
      else this.headers.set(name, value);
    }

    getResponseHeader(name: string) {
      return this.responseHeaders.get(name);
    }

    getAllResponseHeaders() {
      return [...this.responseHeaders.entries()].map(([key, value]) => `${key}: ${value}`).join("\r\n");
    }

    abort() {
      this.aborted = true;
      this.real?.abort();
      const event = new ProgressEvent("abort");
      this.onabort?.(event);
      this.dispatchEvent(event);
    }

    private fire(name: string, target: EventTarget, loaded: number, total: number) {
      const event = new ProgressEvent(name, { lengthComputable: true, loaded, total });
      if (target === this) {
        const handler = (this as unknown as Record<string, ((event: ProgressEvent) => void) | null>)[`on${name}`];
        handler?.(event);
      } else {
        const handler = (target as unknown as Record<string, ((event: ProgressEvent) => void) | null>)[`on${name}`];
        handler?.(event);
      }
      target.dispatchEvent(event);
    }

    send(body?: Document | XMLHttpRequestBodyInit | null) {
      if (this.real) {
        blockedRequests.push(this.url);
        this.real = null;
        queueMicrotask(() => this.fire("error", this, 0, 0));
        return;
      }
      void (async () => {
        const total = body instanceof FormData ? 1_000_000 : 1000;
        for (const step of [0.15, 0.45, 0.8, 1]) {
          await new Promise((resolve) => setTimeout(resolve, 120));
          if (this.aborted) return;
          this.fire("progress", this.upload, Math.round(total * step), total);
        }
        const response = await handleRequest(
          new Request(this.url, { body: body as BodyInit | null, headers: this.headers, method: this.method }),
        );
        if (this.aborted) return;
        this.status = response.status;
        this.statusText = response.statusText;
        this.responseHeaders = response.headers;
        this.responseText = await response.text();
        this.response = this.responseType === "json" ? JSON.parse(this.responseText || "null") : this.responseText;
        this.readyState = 4;
        const change = new Event("readystatechange");
        this.onreadystatechange?.(change);
        this.dispatchEvent(change);
        this.fire("load", this, total, total);
        this.fire("loadend", this, total, total);
      })();
    }
  }
  window.XMLHttpRequest = DemoXhr as unknown as typeof XMLHttpRequest;
}

function installMediaUrls() {
  for (const Element of [HTMLImageElement, HTMLVideoElement, HTMLAudioElement, HTMLSourceElement]) {
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "src")
      ?? Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
    if (!descriptor?.set || !descriptor.get) continue;
    Object.defineProperty(Element.prototype, "src", {
      configurable: true,
      enumerable: descriptor.enumerable,
      get() {
        return descriptor.get!.call(this);
      },
      set(value: string) {
        descriptor.set!.call(this, resolveAssetUrl(String(value)));
      },
    });
  }
  const setAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function patchedSetAttribute(name: string, value: string) {
    if (
      (name === "src" || name === "poster") &&
      (this instanceof HTMLImageElement || this instanceof HTMLMediaElement || this instanceof HTMLSourceElement)
    ) {
      return setAttribute.call(this, name, resolveAssetUrl(String(value)));
    }
    return setAttribute.call(this, name, value);
  };
}

function installDevices() {
  const denied = () => Promise.reject(new DOMException("Camera and microphone are off in the demo.", "NotAllowedError"));
  // The microphone "works" without a device: an empty stream, so the pre-join
  // screen reads it as allowed (no permission banner) and captures nothing. A
  // camera is never available.
  const userMedia = (constraints?: MediaStreamConstraints) =>
    constraints?.audio
      ? Promise.resolve(new MediaStream())
      : Promise.reject(new DOMException("There is no camera in the demo.", "NotFoundError"));
  const devices = navigator.mediaDevices;
  if (devices) {
    Object.defineProperty(devices, "getUserMedia", { configurable: true, value: userMedia });
    Object.defineProperty(devices, "getDisplayMedia", { configurable: true, value: denied });
    Object.defineProperty(devices, "enumerateDevices", {
      configurable: true,
      value: async () => [
        { deviceId: "demo-mic", groupId: "demo", kind: "audioinput", label: "Built-in Microphone", toJSON() { return this; } },
        { deviceId: "demo-cam", groupId: "demo", kind: "videoinput", label: "FaceTime HD Camera", toJSON() { return this; } },
        { deviceId: "demo-speaker", groupId: "demo", kind: "audiooutput", label: "Built-in Speakers", toJSON() { return this; } },
      ],
    });
  }
  if (navigator.permissions?.query) {
    const realQuery = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = (async (descriptor: PermissionDescriptor) => {
      if (["camera", "microphone", "notifications"].includes(descriptor.name)) {
        // Nothing is ever asked for; camera and microphone read as allowed so
        // the call screens do not show a "blocked" banner.
        const state = descriptor.name === "notifications" ? "prompt" : "granted";
        return Object.assign(new EventTarget(), { name: descriptor.name, onchange: null, state }) as PermissionStatus;
      }
      return realQuery(descriptor);
    }) as typeof navigator.permissions.query;
  }
  if ("Notification" in window) {
    Object.defineProperty(Notification, "requestPermission", { configurable: true, value: async () => "default" });
  }
  if (navigator.serviceWorker) {
    Object.defineProperty(navigator.serviceWorker, "register", {
      configurable: true,
      value: () => Promise.reject(new Error("No service worker in the demo.")),
    });
  }
  // No sound at all: media elements stay silent.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function silentPlay() {
    this.muted = true;
    return play.call(this);
  };
  // Web Audio too (the Settings speaker test plays a tone): every context's
  // destination is a muted gain node in front of the real output.
  if (typeof BaseAudioContext !== "undefined") {
    const destination = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, "destination");
    const muted = new WeakMap<BaseAudioContext, GainNode>();
    if (destination?.get) {
      Object.defineProperty(BaseAudioContext.prototype, "destination", {
        configurable: true,
        get(this: BaseAudioContext) {
          let gain = muted.get(this);
          if (!gain) {
            gain = this.createGain();
            gain.gain.value = 0;
            gain.connect(destination.get!.call(this));
            muted.set(this, gain);
          }
          return gain;
        },
      });
    }
  }
}

function installNavigation() {
  document.addEventListener(
    "click",
    (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.hasAttribute("data-demo-link")) return;
      const href = anchor.getAttribute("href") ?? "";
      if (href.startsWith("#/") || href === "#" || /^(mailto|tel):/.test(href)) return;
      if (href.startsWith("/api/") || anchor.hasAttribute("download")) {
        event.preventDefault();
        notAvailable("Downloading files");
        return;
      }
      const appPath = toAppPath(href);
      if (appPath === null) {
        // External link: open in a new tab, never inside the demo frame.
        if (/^https?:/.test(href)) {
          event.preventDefault();
          window.open(href, "_blank", "noopener,noreferrer");
        }
        return;
      }
      if (anchor.target === "_blank") {
        event.preventDefault();
        window.open(`${window.location.pathname}#${appPath}`, "_blank", "noopener,noreferrer");
        return;
      }
      event.preventDefault();
      navigate(appPath);
    },
    true,
  );

  // Plain GET forms with an app path (the admin member search) would load a
  // real page; route them through the hash router instead.
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target as HTMLFormElement | null;
      if (!form || event.defaultPrevented || (form.method || "get").toLowerCase() !== "get") return;
      const action = form.getAttribute("action");
      if (!action || action.startsWith("javascript:")) return;
      const appPath = toAppPath(action);
      if (appPath === null) return;
      event.preventDefault();
      const query = new URLSearchParams();
      for (const [key, value] of new FormData(form, (event as SubmitEvent).submitter)) {
        if (typeof value === "string") query.append(key, value);
      }
      const search = query.toString();
      navigate(`${appPath.split("?")[0]}${search ? `?${search}` : ""}`);
    },
    true,
  );

  const open = window.open.bind(window);
  window.open = (url?: string | URL, target?: string, features?: string) => {
    const href = url ? String(url) : "";
    if (href.startsWith("/api/")) {
      notAvailable("Opening files in a new tab");
      return null;
    }
    const appPath = href && !/^https?:/.test(href) ? toAppPath(href) : null;
    if (appPath !== null) return open(`${window.location.pathname}#${appPath}`, target, features);
    return open(url, target, features);
  };
}

export function installDemoRuntime() {
  installFetch();
  installXhr();
  installMediaUrls();
  installDevices();
  installNavigation();
  window.EventSource = DemoEventSource as unknown as typeof EventSource;
  class NoWebSocket extends EventTarget {
    readyState = 3;
    constructor(url: string) {
      super();
      blockedRequests.push(String(url));
      queueMicrotask(() => this.dispatchEvent(new CloseEvent("close")));
    }
    close() {}
    send() {}
  }
  window.WebSocket = NoWebSocket as unknown as typeof WebSocket;
  navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
    const resolved = new URL(String(url), window.location.href);
    if (isMockApi(resolved)) void handleRequest(new Request(resolved, { body: data ?? null, method: "POST" }));
    return true;
  };
}
