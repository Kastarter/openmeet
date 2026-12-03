// Inside the landing page's iframe, scrollIntoView() and focus() would also
// scroll the landing page itself (the browser scrolls every ancestor frame),
// so opening chat made the page jump. Embedded, both only scroll the demo's
// own scroll areas.

type Block = "start" | "center" | "end" | "nearest";

function isScrollable(element: Element) {
  const { overflowY } = getComputedStyle(element);
  return /(auto|scroll|overlay)/.test(overflowY) && element.scrollHeight > element.clientHeight;
}

function scrollWithinFrame(element: Element, block: Block, behavior?: ScrollBehavior) {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (!isScrollable(parent)) continue;
    const box = parent.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    let delta = 0;
    if (block === "start") delta = rect.top - box.top;
    else if (block === "end") delta = rect.bottom - box.bottom;
    else if (block === "center") delta = rect.top + rect.height / 2 - (box.top + box.height / 2);
    else if (rect.top < box.top) delta = rect.top - box.top;
    else if (rect.bottom > box.bottom) delta = Math.min(rect.bottom - box.bottom, rect.top - box.top);
    if (delta) parent.scrollBy({ behavior, top: delta });
  }
}

export function installEmbedScrolling() {
  let embedded: boolean;
  try {
    embedded = window.self !== window.top;
  } catch {
    embedded = true;
  }
  if (!embedded) return;

  Element.prototype.scrollIntoView = function scrollIntoView(this: Element, options?: boolean | ScrollIntoViewOptions) {
    const block: Block =
      typeof options === "object" ? (options.block ?? "start") : options === false ? "end" : "start";
    scrollWithinFrame(this, block, typeof options === "object" ? options.behavior : undefined);
  };

  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function focusWithinFrame(this: HTMLElement, options?: FocusOptions) {
    focus.call(this, { ...options, preventScroll: true });
    if (!options?.preventScroll) scrollWithinFrame(this, "nearest");
  };
}
