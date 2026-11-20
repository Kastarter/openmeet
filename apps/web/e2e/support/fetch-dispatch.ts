const originalFetch = globalThis.fetch;
let activeFetch = originalFetch;

const dispatchFetch: typeof globalThis.fetch = (input, init) => activeFetch(input, init);

globalThis.fetch = dispatchFetch;

export function resetActiveFetch() {
  activeFetch = originalFetch;
}

export function restoreOriginalFetch() {
  activeFetch = originalFetch;
  globalThis.fetch = originalFetch;
}

export function setActiveFetch(fetchImplementation: typeof globalThis.fetch) {
  activeFetch = fetchImplementation;
}

