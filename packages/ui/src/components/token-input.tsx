"use client";

import { X } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { fieldFocusWithinClasses, fieldSurfaceClasses } from "./input";

const DEFAULT_SEPARATOR = /[\s,;،，]+/u;
const DEFAULT_COMMIT_KEYS = ["Enter", ",", ";", "،", "，"];

/** Splits pasted or typed text on whitespace, commas and semicolons (also Arabic and full-width commas). */
export function splitTokens(raw: string): string[] {
  return raw
    .split(DEFAULT_SEPARATOR)
    .map((token) => token.trim())
    .filter(Boolean);
}

/** Loose email check used by TokenInput when no validate prop is given and type is "email". */
export function isEmailToken(token: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(token.trim());
}

function initialOf(token: string): string {
  const letter = token.trim().match(/\p{L}|\p{N}/u)?.[0] ?? "?";
  return letter.toUpperCase();
}

export interface TokenInputProps {
  /** Committed tokens, such as email addresses. */
  value: string[];
  /** Called with the full next list after an add or a remove. */
  onChange: (next: string[]) => void;
  /** Splits raw text into tokens. Defaults to splitTokens. */
  split?: (raw: string) => string[];
  /** Returns false for tokens that cannot be added. They stay in the text box. Defaults to an email check for type "email". */
  validate?: (token: string) => boolean;
  /** Key used to drop duplicates. Defaults to the lower-cased token. */
  dedupeKey?: (token: string) => string;
  /** Keys that commit the typed text. Defaults to Enter, comma, semicolon, Arabic and full-width commas. */
  commitKeys?: string[];
  /** Message shown with the rejected tokens, such as "Enter a valid email address." */
  invalidMessage?: string;
  /** Called with the rejected tokens after each commit (empty when all were valid). */
  onInvalidChange?: (invalid: string[]) => void;
  /** Text shown in a chip. Defaults to the token. */
  renderLabel?: (token: string) => React.ReactNode;
  /** Extra content inside a chip, before the remove button (for example a role menu). */
  renderAddon?: (token: string) => React.ReactNode;
  /** Shows a round initial before each chip label. Defaults to true. */
  showAvatars?: boolean;
  /** Input type for the text box. "email" gives the right mobile keyboard. Defaults to "email". */
  type?: "email" | "text";
  /** Renders a hidden input with this name holding the tokens joined by ", ". */
  name?: string;
  /** Upper bound on tokens. Extra tokens are ignored. */
  maxTokens?: number;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Requires at least one token for native form validation. */
  required?: boolean;
  /** Puts the field in the error state. */
  invalid?: boolean;
  className?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /**
   * People to suggest while typing (matched on name or value). Picking one adds
   * its value; chips for known values show the label instead of the raw value.
   */
  suggestions?: TokenSuggestion[];
}

export interface TokenSuggestion {
  /** The token added when picked, such as an email address. */
  value: string;
  label: string;
  description?: string;
}

/**
 * Chips input for lists like attendee emails. Enter or a comma adds the typed
 * text, a pasted list is split, Backspace in an empty box removes the last
 * chip, and blur commits what is left. Invalid tokens stay in the box with a message.
 *
 * @example <TokenInput aria-label="Attendees" value={emails} onChange={setEmails} placeholder="Add people by email" />
 */
export function TokenInput({
  value,
  onChange,
  split = splitTokens,
  validate,
  dedupeKey = (token) => token.trim().toLowerCase(),
  commitKeys = DEFAULT_COMMIT_KEYS,
  invalidMessage = "Enter a valid email address.",
  onInvalidChange,
  renderLabel,
  renderAddon,
  showAvatars = true,
  type = "email",
  name,
  maxTokens,
  id,
  placeholder,
  disabled,
  required,
  invalid,
  className,
  inputRef: inputRefProp,
  "aria-describedby": describedByProp,
  suggestions,
  ...aria
}: TokenInputProps) {
  const autoId = React.useId().replace(/:/g, "");
  const inputId = id ?? `${autoId}-input`;
  const errorId = `${inputId}-error`;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const valueRef = React.useRef(value);
  const [draft, setDraft] = React.useState("");
  const [rejected, setRejected] = React.useState<string[]>([]);
  const isValid = validate ?? (type === "email" ? isEmailToken : () => true);
  const listboxId = `${inputId}-suggestions`;
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [suggestionsOpen, setSuggestionsOpen] = React.useState(false);
  const query = draft.trim().toLowerCase();
  const taken = new Set(value.map(dedupeKey));
  const matches =
    suggestions && query
      ? suggestions
          .filter(
            (suggestion) =>
              !taken.has(dedupeKey(suggestion.value)) &&
              (suggestion.label.toLowerCase().includes(query) ||
                suggestion.value.toLowerCase().includes(query)),
          )
          .slice(0, 6)
      : [];
  const showSuggestions = suggestionsOpen && matches.length > 0;
  const labelFor = (token: string) =>
    suggestions?.find((suggestion) => dedupeKey(suggestion.value) === dedupeKey(token))?.label;

  React.useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const setInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof inputRefProp === "function") inputRefProp(node);
      else if (inputRefProp) (inputRefProp as React.MutableRefObject<HTMLInputElement | null>).current = node;
    },
    [inputRefProp],
  );

  const reportRejected = (tokens: string[]) => {
    setRejected(tokens);
    inputRef.current?.setCustomValidity(tokens.length > 0 ? invalidMessage : "");
    onInvalidChange?.(tokens);
  };

  const commit = (raw: string) => {
    const tokens = split(raw);
    if (tokens.length === 0) {
      setDraft("");
      if (rejected.length > 0) reportRejected([]);
      return;
    }
    const good = tokens.filter(isValid);
    const bad = tokens.filter((token) => !isValid(token));
    if (good.length > 0) {
      const seen = new Set(valueRef.current.map(dedupeKey));
      const next = [...valueRef.current];
      for (const token of good) {
        const key = dedupeKey(token);
        if (seen.has(key)) continue;
        if (maxTokens !== undefined && next.length >= maxTokens) break;
        seen.add(key);
        next.push(token.trim());
      }
      if (next.length !== valueRef.current.length) {
        valueRef.current = next;
        onChange(next);
      }
    }
    setDraft(bad.join(" "));
    reportRejected(bad);
  };

  const remove = (token: string) => {
    const next = valueRef.current.filter((candidate) => candidate !== token);
    valueRef.current = next;
    onChange(next);
    inputRef.current?.focus();
  };

  const pick = (suggestion: TokenSuggestion) => {
    commit(suggestion.value);
    setSuggestionsOpen(false);
    setActiveIndex(0);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (showSuggestions) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((current) => (current + step + matches.length) % matches.length);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setSuggestionsOpen(false);
        return;
      }
      if ((event.key === "Enter" || event.key === "Tab") && matches[activeIndex]) {
        event.preventDefault();
        pick(matches[activeIndex]);
        return;
      }
    }
    if (commitKeys.includes(event.key)) {
      event.preventDefault();
      commit(draft);
      return;
    }
    if (event.key === "Backspace" && draft.length === 0 && valueRef.current.length > 0) {
      event.preventDefault();
      remove(valueRef.current[valueRef.current.length - 1]);
    }
  };

  const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (split(pasted).length < 2) return;
    event.preventDefault();
    commit(`${draft} ${pasted}`);
  };

  const showError = invalid || rejected.length > 0;
  const describedBy = [describedByProp, rejected.length > 0 ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div data-slot="token-input" className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div
        data-invalid={showError ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}
        className={cn(
          "flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-xl px-1.5 py-1.5 sm:min-h-9 sm:py-1",
          fieldSurfaceClasses,
          fieldFocusWithinClasses,
          // Field-level errors color the whole box. A rejected entry only marks itself (below).
          invalid && "border-destructive ring-[3px] ring-destructive/15 focus-within:border-destructive focus-within:ring-destructive/25 not-disabled:hover:border-destructive",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {value.map((token) => (
          <span
            key={token}
            dir="auto"
            className="inline-flex h-8 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border bg-foreground/[0.04] ps-1 pe-0.5 text-sm text-foreground sm:h-7 dark:bg-white/6"
          >
            {showAvatars ? (
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-soft-primary text-[11px] font-semibold text-soft-primary-foreground sm:size-5 sm:text-[10px]"
              >
                {initialOf(token)}
              </span>
            ) : null}
            <span className={cn("min-w-0 truncate", !showAvatars && "ps-1.5")} title={labelFor(token) ? token : undefined}>
              {renderLabel ? renderLabel(token) : (labelFor(token) ?? token)}
            </span>
            {renderAddon?.(token)}
            <button
              type="button"
              aria-label={`Remove ${token}`}
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => remove(token)}
              className="relative inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none after:absolute after:-inset-2 after:content-[''] hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/25 sm:size-5"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          ref={setInputRef}
          id={inputId}
          type={type}
          dir="auto"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          required={required && value.length === 0}
          placeholder={value.length === 0 ? placeholder : undefined}
          aria-invalid={showError || undefined}
          aria-describedby={describedBy}
          role={suggestions ? "combobox" : undefined}
          aria-autocomplete={suggestions ? "list" : undefined}
          aria-expanded={suggestions ? showSuggestions : undefined}
          aria-controls={showSuggestions ? listboxId : undefined}
          aria-activedescendant={showSuggestions ? `${listboxId}-${activeIndex}` : undefined}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setSuggestionsOpen(true);
            setActiveIndex(0);
            if (rejected.length > 0) reportRejected([]);
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => {
            setSuggestionsOpen(false);
            commit(draft);
          }}
          className={cn(
            "h-8 min-w-[8rem] flex-1 rounded-full border border-transparent bg-transparent px-1.5 text-base text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:h-7 sm:text-sm",
            rejected.length > 0 && "border-destructive/60 bg-destructive/5 px-2.5 text-destructive",
          )}
          {...aria}
        />
      </div>
      {showSuggestions ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Suggestions"
          // In flow, not floating: inside a dialog body (the only scroller) a
          // floating list would be clipped. At most six rows.
          className="rounded-xl border border-border bg-dialog-raised p-1 shadow-sm"
        >
          {matches.map((suggestion, index) => (
            <div
              key={suggestion.value}
              id={`${listboxId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => pick(suggestion)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm sm:min-h-9",
                index === activeIndex && "bg-accent",
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-soft-primary text-[11px] font-semibold text-soft-primary-foreground"
              >
                {initialOf(suggestion.label)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-foreground">{suggestion.label}</span>
                {suggestion.description ? (
                  <span className="block truncate text-xs text-muted-foreground">{suggestion.description}</span>
                ) : null}
              </span>
            </div>
          ))}
        </div>
      ) : null}
      {rejected.length > 0 ? (
        <p id={errorId} role="alert" dir="auto" className="text-sm leading-5 text-destructive">
          {invalidMessage} {rejected.join(", ")}
        </p>
      ) : null}
      {name ? <input type="hidden" name={name} value={value.join(", ")} /> : null}
    </div>
  );
}
