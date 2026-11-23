"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ClipboardEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";

/**
 * Chat composer input that shows Markdown formatting live (Slack-style) while
 * the value stays the same Markdown string that is sent.
 *
 * The DOM holds every character of the Markdown, so caret offsets are string
 * offsets. Formatting markers (`**`, `_`, `~~`, `` ` ``, link syntax, `- `)
 * are hidden, except around the token the caret is in, where they show faintly
 * so the caret can step out of the token.
 *
 * The ref is textarea-compatible (`value`, `selectionStart`, `selectionEnd`,
 * `setSelectionRange`, `focus`, `dispatchEvent`, `style`, `scrollHeight`,
 * `disabled`), so mention, emoji, dictation and formatting code written for a
 * textarea keeps working.
 */

export interface ComposerInputHandle {
  value: string;
  readonly selectionStart: number;
  readonly selectionEnd: number;
  readonly disabled: boolean;
  readonly scrollHeight: number;
  readonly style: CSSStyleDeclaration;
  setSelectionRange: (start: number, end: number) => void;
  focus: () => void;
  blur: () => void;
  dispatchEvent: (event: Event) => boolean;
}

export interface ComposerChangeEvent {
  currentTarget: ComposerInputHandle;
  target: ComposerInputHandle;
}

type DivProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "onKeyDown" | "onPaste" | "defaultValue" | "dangerouslySetInnerHTML" | "children"
>;

export interface MarkdownComposerInputProps extends DivProps {
  value: string;
  onChange: (event: ComposerChangeEvent) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  onPaste?: (event: ClipboardEvent<HTMLDivElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  name?: string;
}

/* ------------------------------------------------------------------ render */

interface Piece {
  cls: string;
  text: string;
  /** Token index the piece belongs to, for showing markers near the caret. */
  token?: number;
  start: number;
}

const INLINE =
  /(\*\*)([^*\n]+?)(\*\*)|(~~)([^~\n]+?)(~~)|(`)([^`\n]+?)(`)|(?<![\w*])(_)([^_\n]+?)(_)(?![\w])|(?<![\w*])(\*)([^*\n]+?)(\*)(?![\w*])|(\[)([^\]\n]+)(\]\([^)\s]*\))/g;

function tokenize(value: string) {
  const pieces: Piece[] = [];
  const tokens: Array<{ end: number; start: number }> = [];
  let offset = 0;

  const pushText = (text: string, cls = "") => {
    if (!text) return;
    pieces.push({ cls, start: offset, text });
    offset += text.length;
  };

  const inline = (line: string, base: string) => {
    let last = 0;
    for (const match of line.matchAll(INLINE)) {
      const index = match.index ?? 0;
      pushText(line.slice(last, index), base);
      const groups = match.slice(1);
      const at = groups.findIndex((group) => group !== undefined);
      const [open, inner, close] = [groups[at], groups[at + 1], groups[at + 2]];
      const kind = ["bold", "strike", "code", "italic", "italic", "link"][at / 3];
      const token = tokens.length;
      tokens.push({ end: offset + match[0].length, start: offset });
      pieces.push({ cls: "md-mark", start: offset, text: open, token });
      offset += open.length;
      pieces.push({ cls: `md-${kind} ${base}`.trim(), start: offset, text: inner, token });
      offset += inner.length;
      pieces.push({ cls: "md-mark", start: offset, text: close, token });
      offset += close.length;
      last = index + match[0].length;
    }
    pushText(line.slice(last), base);
  };

  const lines = value.split("\n");
  let inFence = false;
  lines.forEach((line, lineIndex) => {
    if (/^```/.test(line)) {
      const token = tokens.length;
      tokens.push({ end: offset + line.length, start: offset });
      pieces.push({ cls: "md-mark md-fence", start: offset, text: line, token });
      offset += line.length;
      inFence = !inFence;
    } else if (inFence) {
      pushText(line, "md-codeblock");
    } else {
      const list = /^([-*•]) /.exec(line);
      if (list) {
        pieces.push({ cls: "md-bullet", start: offset, text: list[0] });
        offset += list[0].length;
        inline(line.slice(list[0].length), "");
      } else {
        inline(line, "");
      }
    }
    if (lineIndex < lines.length - 1) pushText("\n");
  });

  return { pieces, tokens };
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderHtml(value: string, caret: number | null) {
  const { pieces, tokens } = tokenize(value);
  const active = new Set<number>();
  if (caret !== null) {
    tokens.forEach((token, index) => {
      if (caret >= token.start && caret <= token.end) active.add(index);
    });
  }
  let html = "";
  for (const piece of pieces) {
    const cls = [
      piece.cls,
      piece.token !== undefined && active.has(piece.token) && piece.cls.includes("md-mark")
        ? "md-mark-active"
        : "",
    ]
      .filter(Boolean)
      .join(" ");
    html += cls ? `<span class="${cls}">${escapeHtml(piece.text)}</span>` : escapeHtml(piece.text);
  }
  // A trailing newline needs a following character to get its own line. An
  // empty input stays truly empty: a lone <br> there made Chrome misplace the
  // first IME composition ("مر" then "مرحبا" became "ممرحبا").
  if (value.endsWith("\n")) html += "<br>";
  return html;
}

/* --------------------------------------------------------- dom <-> offsets */

function readText(root: HTMLElement) {
  let text = "";
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent ?? "";
      return;
    }
    if (node instanceof HTMLBRElement) {
      if (node.nextSibling || node.parentNode !== root) text += "\n";
      return;
    }
    const block = node instanceof HTMLDivElement || node instanceof HTMLParagraphElement;
    if (block && node !== root && text && !text.endsWith("\n")) text += "\n";
    node.childNodes.forEach(walk);
  };
  root.childNodes.forEach(walk);
  return text;
}

function offsetOf(root: HTMLElement, node: Node, nodeOffset: number) {
  const range = document.createRange();
  range.selectNodeContents(root);
  try {
    range.setEnd(node, nodeOffset);
  } catch {
    return readText(root).length;
  }
  const fragment = range.cloneContents();
  const holder = document.createElement("div");
  holder.appendChild(fragment);
  return readText(holder).length;
}

function locate(root: HTMLElement, target: number): [Node, number] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let remaining = target;
  let lastVisible: Text | null = null;
  let node = walker.nextNode() as Text | null;
  while (node) {
    const length = node.data.length;
    const hidden = node.parentElement?.classList.contains("md-mark") &&
      !node.parentElement.classList.contains("md-mark-active");
    if (remaining <= length && !hidden) return [node, remaining];
    if (remaining <= length && hidden) {
      // Hidden markers cannot hold the caret; use the next visible place.
      const next = walker.nextNode() as Text | null;
      if (next) return [next, 0];
      return lastVisible ? [lastVisible, lastVisible.data.length] : [root, root.childNodes.length];
    }
    remaining -= length;
    if (!hidden) lastVisible = node;
    node = walker.nextNode() as Text | null;
  }
  return lastVisible ? [lastVisible, lastVisible.data.length] : [root, root.childNodes.length];
}

/* --------------------------------------------------------------- component */

export const MarkdownComposerInput = forwardRef<ComposerInputHandle, MarkdownComposerInputProps>(
  function MarkdownComposerInput(
    { value, onChange, onKeyDown, onPaste, placeholder, disabled, maxLength = 5_000, name, className, ...rest },
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const valueRef = useRef(value);
    const selectionRef = useRef<[number, number]>([value.length, value.length]);
    const composingRef = useRef(false);
    const historyRef = useRef<{ index: number; stack: Array<{ caret: number; value: string }>; at: number }>({
      at: 0,
      index: 0,
      stack: [{ caret: value.length, value }],
    });
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const readSelection = useCallback((): [number, number] => {
      const root = rootRef.current;
      const selection = typeof window === "undefined" ? null : window.getSelection();
      if (!root || !selection || selection.rangeCount === 0) return selectionRef.current;
      const range = selection.getRangeAt(0);
      if (!root.contains(range.startContainer)) return selectionRef.current;
      const start = offsetOf(root, range.startContainer, range.startOffset);
      const end = offsetOf(root, range.endContainer, range.endOffset);
      return [Math.min(start, end), Math.max(start, end)];
    }, []);

    const placeCaret = useCallback((start: number, end: number) => {
      const root = rootRef.current;
      if (!root || document.activeElement !== root) return;
      const selection = window.getSelection();
      if (!selection) return;
      const [startNode, startOffset] = locate(root, start);
      const [endNode, endOffset] = locate(root, end);
      const range = document.createRange();
      range.setStart(startNode, startOffset);
      range.setEnd(endNode, endOffset);
      selection.removeAllRanges();
      selection.addRange(range);
    }, []);

    const paint = useCallback(
      (next: string, selection: [number, number]) => {
        const root = rootRef.current;
        if (!root) return;
        const focused = document.activeElement === root;
        root.innerHTML = renderHtml(next, focused ? selection[1] : null);
        root.dataset.empty = next ? "false" : "true";
        if (focused) placeCaret(selection[0], selection[1]);
      },
      [placeCaret],
    );

    const handle: ComposerInputHandle = {
      get value() {
        return valueRef.current;
      },
      set value(next: string) {
        valueRef.current = next.slice(0, maxLength);
        paint(valueRef.current, selectionRef.current);
      },
      get selectionStart() {
        return selectionRef.current[0];
      },
      get selectionEnd() {
        return selectionRef.current[1];
      },
      get disabled() {
        return Boolean(disabled);
      },
      get scrollHeight() {
        return rootRef.current?.scrollHeight ?? 0;
      },
      get style() {
        return (rootRef.current?.style ?? document.createElement("div").style) as CSSStyleDeclaration;
      },
      setSelectionRange(start: number, end: number) {
        const length = valueRef.current.length;
        selectionRef.current = [Math.max(0, Math.min(start, length)), Math.max(0, Math.min(end, length))];
        paint(valueRef.current, selectionRef.current);
      },
      focus() {
        rootRef.current?.focus();
        paint(valueRef.current, selectionRef.current);
      },
      blur() {
        rootRef.current?.blur();
      },
      dispatchEvent(event: Event) {
        if (event.type === "input") {
          record(valueRef.current, selectionRef.current[1]);
          onChangeRef.current({ currentTarget: handle, target: handle });
        }
        return true;
      },
    };
    const handleRef = useRef(handle);
    handleRef.current = handle;
    // handleRef always holds the latest handle; the ref object itself is stable.
    useImperativeHandle(ref, () => handleRef.current, []);

    function record(next: string, caret: number) {
      const history = historyRef.current;
      const now = Date.now();
      const top = history.stack[history.index];
      if (top && top.value === next) return;
      history.stack = history.stack.slice(0, history.index + 1);
      // Typing bursts collapse into one undo step.
      if (now - history.at < 600 && history.stack.length > 1) history.stack[history.index] = { caret, value: next };
      else {
        history.stack.push({ caret, value: next });
        history.index = history.stack.length - 1;
        if (history.stack.length > 200) {
          history.stack.shift();
          history.index -= 1;
        }
      }
      history.at = now;
    }

    function commit(next: string, caret: number) {
      valueRef.current = next.slice(0, maxLength);
      const clamped = Math.min(caret, valueRef.current.length);
      selectionRef.current = [clamped, clamped];
      paint(valueRef.current, selectionRef.current);
      record(valueRef.current, clamped);
      onChangeRef.current({ currentTarget: handleRef.current, target: handleRef.current });
    }

    function insertAtSelection(text: string) {
      const [start, end] = readSelection();
      const current = valueRef.current;
      commit(current.slice(0, start) + text + current.slice(end), start + text.length);
    }

    // External value changes (send clears it, drafts restore it).
    useLayoutEffect(() => {
      if (value === valueRef.current) return;
      valueRef.current = value;
      selectionRef.current = [value.length, value.length];
      historyRef.current = { at: 0, index: 0, stack: [{ caret: value.length, value }] };
      paint(value, selectionRef.current);
    }, [value, paint]);

    useLayoutEffect(() => {
      paint(valueRef.current, selectionRef.current);
      // First paint only; later paints follow edits.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Caret moves (clicks, arrows) re-show markers for the token under it.
    useEffect(() => {
      const onSelectionChange = () => {
        const root = rootRef.current;
        if (!root || document.activeElement !== root || composingRef.current) return;
        const next = readSelection();
        const [oldStart, oldEnd] = selectionRef.current;
        if (next[0] === oldStart && next[1] === oldEnd) return;
        selectionRef.current = next;
        if (next[0] === next[1]) paint(valueRef.current, next);
      };
      document.addEventListener("selectionchange", onSelectionChange);
      return () => document.removeEventListener("selectionchange", onSelectionChange);
    }, [paint, readSelection]);

    return (
      <>
        <div
          {...rest}
          aria-disabled={disabled || undefined}
          aria-multiline="true"
          aria-placeholder={placeholder}
          className={`portal-md-composer ${className ?? ""}`}
          contentEditable={!disabled}
          data-placeholder={placeholder}
          onBlur={(event) => {
            paint(valueRef.current, selectionRef.current);
            rest.onBlur?.(event);
          }}
          onCompositionEnd={() => {
            composingRef.current = false;
            const root = rootRef.current;
            if (!root) return;
            const [, caret] = readSelection();
            commit(readText(root), caret);
          }}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onFocus={(event) => {
            paint(valueRef.current, selectionRef.current);
            rest.onFocus?.(event);
          }}
          onInput={() => {
            if (composingRef.current) return;
            const root = rootRef.current;
            if (!root) return;
            const [, caret] = readSelection();
            commit(readText(root), caret);
          }}
          onKeyDown={(event) => {
            // Keys during IME composition (Enter confirms a candidate) belong to
            // the IME: never send, format or reformat mid-composition.
            if (composingRef.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
            selectionRef.current = readSelection();
            onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing) return;
            const mod = event.metaKey || event.ctrlKey;
            if (mod && event.key.toLowerCase() === "z") {
              event.preventDefault();
              const history = historyRef.current;
              history.index = event.shiftKey
                ? Math.min(history.stack.length - 1, history.index + 1)
                : Math.max(0, history.index - 1);
              const entry = history.stack[history.index];
              valueRef.current = entry.value;
              selectionRef.current = [entry.caret, entry.caret];
              history.at = 0;
              paint(entry.value, selectionRef.current);
              onChangeRef.current({ currentTarget: handleRef.current, target: handleRef.current });
              return;
            }
            if (event.key === "Enter") {
              // Plain Enter is handled by the caller (send); anything left is a new line.
              event.preventDefault();
              insertAtSelection("\n");
            }
          }}
          onPaste={(event) => {
            onPaste?.(event);
            if (event.defaultPrevented) return;
            event.preventDefault();
            insertAtSelection(event.clipboardData.getData("text/plain"));
          }}
          onDrop={(event) => {
            // Text drops would bring HTML in; files are handled by the composer frame.
            if (!event.dataTransfer.files.length) event.preventDefault();
          }}
          ref={rootRef}
          role={rest.role ?? "textbox"}
          spellCheck
          suppressContentEditableWarning
          tabIndex={disabled ? -1 : 0}
        />
        {name ? <input name={name} type="hidden" value={value} /> : null}
      </>
    );
  },
);
