"use client";

import { ChatComposer, ChatSendButton, ChatToolbarButton, DropdownMenu } from "@openmeet/ui";
import {
  AtSign,
  Bold,
  Code,
  Italic,
  Link2,
  List,
  Mic,
  Paperclip,
  Plus,
  Smile,
  Strikethrough,
  Type,
} from "lucide-react";
import {
  useLayoutEffect,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { EMOJI_PICKER_EMOJIS, EmojiPicker } from "@/components/messaging/emoji-picker";
import {
  MarkdownComposerInput,
  type ComposerChangeEvent,
  type ComposerInputHandle,
  type MarkdownComposerInputProps,
} from "@/components/messaging/markdown-composer-input";
import { DictationButton } from "@/components/voice/dictation-button";

/**
 * The message box every chat uses (channels, DMs, threads, OpenMeet AI chats
 * and the in-call meeting chat): one rounded box with the formatting, emoji,
 * @ and attach controls inside, the round send button on the right, a
 * Markdown input that grows with its text, and Enter to send.
 *
 * The parent owns the text. Its `onKeyDown` runs first; calling
 * `preventDefault()` there (a mention or command menu took the key) skips the
 * composer's own shortcuts and Enter-to-send.
 */

export type ComposerFormat = "bold" | "code" | "italic" | "link" | "list" | "strike";

const LABELS = {
  ar: {
    add: "إضافة",
    attachFile: "إرفاق ملف",
    bold: "غامق",
    code: "رمز برمجي",
    emoji: "رموز تعبيرية",
    formatting: "أدوات التنسيق",
    italic: "مائل",
    link: "رابط",
    linkText: "نص الرابط",
    list: "قائمة نقطية",
    mention: "الإشارة إلى شخص",
    recordVoice: "تسجيل رسالة صوتية",
    strike: "يتوسطه خط",
  },
  en: {
    add: "Add",
    attachFile: "Attach a file",
    bold: "Bold",
    code: "Code",
    emoji: "Emoji",
    formatting: "Formatting",
    italic: "Italic",
    link: "Link",
    linkText: "link text",
    list: "Bulleted list",
    mention: "Mention someone",
    recordVoice: "Record a voice message",
    strike: "Strikethrough",
  },
};

const TOOL_ICON_CLASS =
  "inline-flex size-8 items-center justify-center rounded-full text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

type Edit = { cursorEnd: number; cursorStart: number; value: string };

/** Writes through the input so its onChange (mentions, typing) still runs. */
function writeComposer(
  element: ComposerInputHandle | null,
  transform: (value: string, start: number, end: number) => Edit,
) {
  if (!element || element.disabled) return;
  const result = transform(element.value, element.selectionStart, element.selectionEnd);
  element.value = result.value;
  element.setSelectionRange(result.cursorStart, result.cursorEnd);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.focus();
}

export function applyComposerFormat(element: ComposerInputHandle | null, kind: ComposerFormat, linkText: string) {
  writeComposer(element, (value, start, end) => {
    const selected = value.slice(start, end);
    if (kind === "list") {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const listed = value
        .slice(lineStart, end)
        .split("\n")
        .map((line) => (line.startsWith("- ") ? line : `- ${line}`))
        .join("\n");
      const cursor = lineStart + listed.length;
      return { cursorEnd: cursor, cursorStart: cursor, value: value.slice(0, lineStart) + listed + value.slice(end) };
    }
    if (kind === "link") {
      const label = selected || linkText;
      const inserted = `[${label}](https://)`;
      const urlStart = start + label.length + 3;
      return { cursorEnd: urlStart + 8, cursorStart: urlStart, value: value.slice(0, start) + inserted + value.slice(end) };
    }
    const marker =
      kind === "bold" ? "**" : kind === "italic" ? "_" : kind === "strike" ? "~~" : selected.includes("\n") ? "```" : "`";
    // Pressing the same button again at the end of the token steps out of it
    // (like turning Bold off), instead of nesting an empty pair.
    if (start === end && marker !== "```" && value.startsWith(marker, start)) {
      const cursor = start + marker.length;
      return { cursorEnd: cursor, cursorStart: cursor, value };
    }
    const open = marker === "```" ? "```\n" : marker;
    const close = marker === "```" ? "\n```" : marker;
    return {
      cursorEnd: start + open.length + selected.length,
      cursorStart: start + open.length,
      value: value.slice(0, start) + open + selected + close + value.slice(end),
    };
  });
}

export function insertComposerText(element: ComposerInputHandle | null, text: string) {
  writeComposer(element, (value, start, end) => {
    const cursor = start + text.length;
    return { cursorEnd: cursor, cursorStart: cursor, value: value.slice(0, start) + text + value.slice(end) };
  });
}

/** Dictated text goes in at the cursor for editing; it is never sent on its own. */
export function insertComposerDictation(element: ComposerInputHandle | null, text: string) {
  writeComposer(element, (value, start, end) => {
    const before = start > 0 && !/\s/u.test(value[start - 1] ?? "") ? " " : "";
    const after = end < value.length && !/\s/u.test(value[end] ?? "") ? " " : "";
    const inserted = `${before}${text}${after}`;
    const cursor = start + inserted.length;
    return { cursorEnd: cursor, cursorStart: cursor, value: value.slice(0, start) + inserted + value.slice(end) };
  });
}

function insertMentionTrigger(element: ComposerInputHandle | null) {
  writeComposer(element, (value, start, end) => {
    const text = `${start > 0 && !/\s/u.test(value[start - 1] ?? "") ? " " : ""}@`;
    const cursor = start + text.length;
    return { cursorEnd: cursor, cursorStart: cursor, value: value.slice(0, start) + text + value.slice(end) };
  });
}

/** Slack's shortcuts: Cmd/Ctrl+B, I, Shift+X (strike), Shift+C (code). */
function formatShortcut(event: KeyboardEvent<HTMLElement>): ComposerFormat | null {
  if (!(event.metaKey || event.ctrlKey) || event.altKey) return null;
  const key = event.key.toLowerCase();
  if (!event.shiftKey && key === "b") return "bold";
  if (!event.shiftKey && key === "i") return "italic";
  if (event.shiftKey && key === "x") return "strike";
  if (event.shiftKey && key === "c") return "code";
  return null;
}

type InputAria = Pick<
  MarkdownComposerInputProps,
  "aria-activedescendant" | "aria-autocomplete" | "aria-controls" | "aria-expanded" | "aria-haspopup" | "role"
>;

export interface MessageComposerProps {
  inputRef: RefObject<ComposerInputHandle | null>;
  value: string;
  onChange: (event: ComposerChangeEvent) => void;
  onSend: () => void;
  /** Whether there is something to send (text or queued files). */
  canSend: boolean;
  /** A send or upload is in flight: the send button spins and is disabled. */
  busy?: boolean;
  /** Disables the text input. */
  disabled?: boolean;
  /** Disables attach, emoji, @ and dictation, for example while sending. */
  toolsDisabled?: boolean;
  isArabic?: boolean;
  placeholder: string;
  inputLabel: string;
  sendLabel: string;
  sendTitle?: string;
  name?: string;
  inputId?: string;
  maxLength?: number;
  /** Tailwind max height of the input before it scrolls. */
  maxHeightClassName?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  onPaste?: (event: ClipboardEvent<HTMLDivElement>) => void;
  inputAria?: InputAria;
  "aria-describedby"?: string;
  /** Upload chips, a quote preview and the like above the text. */
  header?: ReactNode;
  dragging?: boolean;
  dropLabel?: ReactNode;
  onDragEnter?: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave?: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver?: (event: DragEvent<HTMLDivElement>) => void;
  onDrop?: (event: DragEvent<HTMLDivElement>) => void;
  /** Shows "+": attach directly, or a menu when voice messages are offered too. */
  onAttach?: () => void;
  attachDisabled?: boolean;
  onRecordVoice?: () => void;
  /** The Formatting (Aa) toggle with bold, italic, strike, code, link, list. */
  formatting?: boolean;
  /** The @ button, which types "@" to open the mention menu. */
  mention?: boolean;
  dictation?: boolean;
  /** Extra controls after @ (for example "Also send to channel"). */
  tools?: ReactNode;
  /** Controls just before send (for example voice mode). */
  endTools?: ReactNode;
  /** Hidden file inputs and the like. */
  children?: ReactNode;
}

export function MessageComposer({
  inputRef,
  value,
  onChange,
  onSend,
  canSend,
  busy = false,
  disabled = false,
  toolsDisabled = false,
  isArabic = false,
  placeholder,
  inputLabel,
  sendLabel,
  sendTitle,
  name,
  inputId,
  maxLength = 5_000,
  maxHeightClassName = "max-h-60",
  onKeyDown,
  onPaste,
  inputAria,
  "aria-describedby": describedBy,
  header,
  dragging,
  dropLabel,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop,
  onAttach,
  attachDisabled,
  onRecordVoice,
  formatting = true,
  mention = true,
  dictation = true,
  tools,
  endTools,
  children,
}: MessageComposerProps) {
  const labels = LABELS[isArabic ? "ar" : "en"];
  const [formattingOpen, setFormattingOpen] = useState(false);

  // The box grows with its text up to its max height, then scrolls.
  useLayoutEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [inputRef, value]);

  const format = (kind: ComposerFormat) => applyComposerFormat(inputRef.current, kind, labels.linkText);
  const formatButtons: Array<{ icon: ReactNode; kind: ComposerFormat; label: string }> = [
    { icon: <Bold aria-hidden="true" />, kind: "bold", label: labels.bold },
    { icon: <Italic aria-hidden="true" />, kind: "italic", label: labels.italic },
    { icon: <Strikethrough aria-hidden="true" />, kind: "strike", label: labels.strike },
    { icon: <Code aria-hidden="true" />, kind: "code", label: labels.code },
    { icon: <Link2 aria-hidden="true" />, kind: "link", label: labels.link },
    { icon: <List aria-hidden="true" />, kind: "list", label: labels.list },
  ];

  return (
    <ChatComposer
      dragging={dragging}
      dropLabel={dropLabel}
      header={header}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      toolbar={
        <>
          {onAttach ? (
            onRecordVoice ? (
              <DropdownMenu.Simple
                trigger={
                  <ChatToolbarButton disabled={toolsDisabled || attachDisabled} label={labels.add}>
                    <Plus aria-hidden="true" />
                  </ChatToolbarButton>
                }
              >
                <DropdownMenu.Popup align="start" dir={isArabic ? "rtl" : "ltr"} side="top" width="md">
                  <DropdownMenu.Items>
                    <DropdownMenu.Item icon={<Paperclip className="size-4" />} onClick={onAttach}>
                      {labels.attachFile}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item icon={<Mic className="size-4" />} onClick={onRecordVoice}>
                      {labels.recordVoice}
                    </DropdownMenu.Item>
                  </DropdownMenu.Items>
                </DropdownMenu.Popup>
              </DropdownMenu.Simple>
            ) : (
              <ChatToolbarButton
                disabled={toolsDisabled || attachDisabled}
                label={labels.attachFile}
                onClick={onAttach}
              >
                <Plus aria-hidden="true" />
              </ChatToolbarButton>
            )
          ) : null}
          {formatting ? (
            <>
              <ChatToolbarButton
                active={formattingOpen}
                aria-expanded={formattingOpen}
                label={labels.formatting}
                onClick={() => setFormattingOpen((current) => !current)}
              >
                <Type aria-hidden="true" />
              </ChatToolbarButton>
              {formattingOpen ? (
                <span className="flex items-center gap-0.5 max-sm:order-first max-sm:basis-full" data-slot="composer-formatting">
                  {formatButtons.map((button) => (
                    <ChatToolbarButton
                      key={button.kind}
                      label={button.label}
                      onClick={() => format(button.kind)}
                      onMouseDown={(event) => event.preventDefault()}
                    >
                      {button.icon}
                    </ChatToolbarButton>
                  ))}
                </span>
              ) : null}
            </>
          ) : null}
          <span className="portal-chat-emoji-trigger">
            <EmojiPicker
              disabled={toolsDisabled}
              onSelect={(shortname) =>
                insertComposerText(
                  inputRef.current,
                  EMOJI_PICKER_EMOJIS.find((entry) => entry.shortname === shortname)?.character ?? `:${shortname}:`,
                )
              }
              triggerClassName={TOOL_ICON_CLASS}
              triggerIcon={<Smile aria-hidden="true" className="size-4" />}
              triggerLabel={labels.emoji}
            />
          </span>
          {mention ? (
            <ChatToolbarButton
              disabled={toolsDisabled}
              label={labels.mention}
              onClick={() => insertMentionTrigger(inputRef.current)}
            >
              <AtSign aria-hidden="true" />
            </ChatToolbarButton>
          ) : null}
          {tools}
          <span className="flex-1" />
          {dictation ? (
            <DictationButton
              appearance="composer"
              disabled={toolsDisabled}
              isArabic={isArabic}
              onTranscript={(text) => insertComposerDictation(inputRef.current, text)}
            />
          ) : null}
          {endTools}
          <ChatSendButton
            busy={busy}
            disabled={busy || !canSend}
            label={sendLabel}
            onClick={onSend}
            title={sendTitle ?? `${sendLabel} (Enter)`}
          />
        </>
      }
    >
      {children}
      <MarkdownComposerInput
        {...inputAria}
        aria-describedby={describedBy}
        aria-label={inputLabel}
        className={`portal-chat-textarea block ${maxHeightClassName} min-h-[44px] w-full overflow-y-auto bg-transparent px-4 pb-1 pt-3 text-[15px] leading-[1.45] text-foreground outline-none max-sm:text-[16px]`}
        dir="auto"
        disabled={disabled}
        id={inputId}
        maxLength={maxLength}
        name={name}
        onChange={onChange}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          const kind = formatShortcut(event);
          if (kind) {
            event.preventDefault();
            format(kind);
            return;
          }
          // Enter sends, Shift+Enter adds a line.
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            if (canSend && !busy) onSend();
          }
        }}
        onPaste={onPaste}
        placeholder={placeholder}
        ref={inputRef}
        value={value}
      />
    </ChatComposer>
  );
}
