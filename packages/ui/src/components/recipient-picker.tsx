"use client";

import { LoaderCircle, X } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/*
 * Recipient picker: a "To:" style field that holds chips and suggests people,
 * channels or apps as you type (Slack's new message field). The app owns the
 * search; this component owns the chips, the listbox and the keyboard.
 */

export interface RecipientOption {
  id: string;
  label: string;
  /** Muted text after the label, such as an email or "Channel". */
  description?: React.ReactNode;
  /** 20px leading visual: avatar, # or app icon. */
  icon?: React.ReactNode;
  /** Small tag after the label, such as "App". */
  badge?: React.ReactNode;
}

export interface RecipientPickerProps {
  /** Leading label, such as "To:". Also names the field. */
  label: string;
  selected: RecipientOption[];
  onRemove: (id: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  /** Suggestions for the current query, already filtered and ranked. */
  options: RecipientOption[];
  onSelect: (option: RecipientOption) => void;
  /** Enter on an empty query (for example to jump to the composer). */
  onSubmit?: () => void;
  placeholder?: string;
  /** Text for a chip's remove button. */
  removeLabel?: (option: RecipientOption) => string;
  /** Shown in the list when the query matches nothing. */
  emptyText?: React.ReactNode;
  loading?: boolean;
  /** Show suggestions on focus before anything is typed. */
  suggestOnFocus?: boolean;
  /** "bare" sits in a header row; "field" is a bordered form control. */
  variant?: "bare" | "field";
  disabled?: boolean;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  /** Hint on the highlighted row, such as "Enter". */
  activeHint?: React.ReactNode;
  className?: string;
}

export function RecipientPicker({
  label,
  selected,
  onRemove,
  query,
  onQueryChange,
  options,
  onSelect,
  onSubmit,
  placeholder,
  removeLabel = (option) => `Remove ${option.label}`,
  emptyText,
  loading = false,
  suggestOnFocus = false,
  variant = "bare",
  disabled,
  autoFocus,
  inputRef,
  activeHint,
  className,
}: RecipientPickerProps) {
  const listId = React.useId();
  const [focused, setFocused] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const localInput = React.useRef<HTMLInputElement | null>(null);
  const setInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      localInput.current = node;
      if (typeof inputRef === "function") inputRef(node);
      else if (inputRef) (inputRef as React.RefObject<HTMLInputElement | null>).current = node;
    },
    [inputRef],
  );

  const open = focused && !disabled && (query.trim().length > 0 || suggestOnFocus);
  const activeIndex = Math.min(active, Math.max(0, options.length - 1));
  const activeId = open && options[activeIndex] ? `${listId}-${activeIndex}` : undefined;

  React.useEffect(() => setActive(0), [query]);

  const choose = (option: RecipientOption) => {
    onSelect(option);
    onQueryChange("");
    localInput.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" && open && options.length) {
      event.preventDefault();
      setActive((current) => (current + 1) % options.length);
    } else if (event.key === "ArrowUp" && open && options.length) {
      event.preventDefault();
      setActive((current) => (current - 1 + options.length) % options.length);
    } else if (event.key === "Enter") {
      if (open && options[activeIndex]) {
        event.preventDefault();
        choose(options[activeIndex]);
      } else if (!query.trim() && onSubmit) {
        event.preventDefault();
        onSubmit();
      }
    } else if (event.key === "Backspace" && !query && selected.length) {
      onRemove(selected[selected.length - 1].id);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      onQueryChange("");
    }
  };

  return (
    <div className={cn("relative", className)} data-slot="recipient-picker">
      <div
        className={cn(
          "flex min-h-10 flex-wrap items-center gap-1.5",
          variant === "field"
            ? "rounded-lg border border-input bg-card px-2.5 py-1.5 focus-within:border-foreground/30"
            : "px-0 py-1.5",
        )}
        onClick={() => localInput.current?.focus()}
      >
        <span className="shrink-0 text-[15px] text-muted-foreground" aria-hidden="true">
          {label}
        </span>
        {selected.map((option) => (
          <span
            className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-md bg-soft-primary ps-1 pe-0.5 text-[14px] font-medium text-soft-primary-foreground"
            data-slot="recipient-chip"
            key={option.id}
          >
            {option.icon ? (
              <span className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded [&_svg]:size-3.5">
                {option.icon}
              </span>
            ) : null}
            <span className="truncate" dir="auto">
              {option.label}
            </span>
            <button
              aria-label={removeLabel(option)}
              className="relative inline-flex size-6 items-center justify-center rounded text-current/70 outline-none hover:bg-primary/10 hover:text-current focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                onRemove(option.id);
                localInput.current?.focus();
              }}
              title={removeLabel(option)}
              type="button"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-controls={open ? listId : undefined}
          aria-expanded={open}
          aria-label={label.replace(/:$/, "")}
          autoComplete="off"
          autoFocus={autoFocus}
          className="h-7 min-w-[8rem] flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground max-sm:text-[16px]"
          disabled={disabled}
          onBlur={() => setFocused(false)}
          onChange={(event) => onQueryChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={onKeyDown}
          placeholder={selected.length ? undefined : placeholder}
          ref={setInputRef}
          role="combobox"
          spellCheck={false}
          type="text"
          value={query}
        />
        {loading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-muted-foreground" /> : null}
      </div>
      {open ? (
        <div
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-[0_8px_24px_var(--shadow-ink)]"
          id={listId}
          // Keep focus in the input while clicking an option.
          onMouseDown={(event) => event.preventDefault()}
          role="listbox"
        >
          {options.length ? (
            options.map((option, index) => (
              <div
                aria-selected={index === activeIndex}
                className={cn(
                  "flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[14px] pointer-coarse:h-11",
                  index === activeIndex && "bg-accent",
                )}
                id={`${listId}-${index}`}
                key={option.id}
                onClick={() => choose(option)}
                onMouseMove={() => setActive(index)}
                role="option"
              >
                <span className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded text-muted-foreground [&_svg]:size-4">
                  {option.icon}
                </span>
                <span className="truncate font-medium text-foreground" dir="auto">
                  {option.label}
                </span>
                {option.badge ? (
                  <span className="shrink-0 rounded bg-surface-2 px-1 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
                    {option.badge}
                  </span>
                ) : null}
                {option.description ? (
                  <span className="min-w-0 truncate text-[13px] text-muted-foreground" dir="auto">
                    {option.description}
                  </span>
                ) : null}
                {index === activeIndex && activeHint ? (
                  <span className="ms-auto shrink-0 text-[12px] text-muted-foreground max-sm:hidden">{activeHint}</span>
                ) : null}
              </div>
            ))
          ) : loading ? null : (
            <p className="px-2 py-2 text-[13px] text-muted-foreground">{emptyText}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
