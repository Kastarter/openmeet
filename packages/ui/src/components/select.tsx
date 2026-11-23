"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

import { cn } from "../lib/utils";
import {
  FieldShell,
  needsFieldShell,
  useFieldContextOptional,
  splitFieldProps,
  type FieldShortcutProps,
} from "./field";
import { fieldFocusClasses, fieldInvalidClasses } from "./input";

/*
 * Two ways to use Select:
 *
 * 1. Convenience: <Select value onValueChange placeholder>{<SelectItem>...}</Select>
 *    renders the trigger and popup for you.
 * 2. Composable: <SelectRoot><SelectTrigger><SelectValue /></SelectTrigger>
 *    <SelectPopup><SelectItem /></SelectPopup></SelectRoot> for custom layouts.
 *
 * Values are strings. An empty string means "nothing selected" and shows the
 * placeholder.
 */

export type SelectSize = "xs" | "sm" | "md" | "lg";
export type SelectShape = "rounded" | "round";
type TriggerState = "default" | "success" | "error";

type ItemLabels = Record<string, React.ReactNode>;

// Touch devices get a 44px tall trigger at every size.
const triggerSizeClasses: Record<SelectSize, string> = {
  xs: "h-7 px-3 py-1 text-xs [&_svg]:size-4 [@media(pointer:coarse)]:min-h-11",
  sm: "h-8 px-3 py-1.5 text-xs [&_svg]:size-[18px] [@media(pointer:coarse)]:min-h-11",
  md: "h-9 px-3 py-2 text-xs [&_svg]:size-5 [@media(pointer:coarse)]:min-h-11",
  lg: "h-10 px-3 py-2.5 text-sm [&_svg]:size-5 [@media(pointer:coarse)]:min-h-11",
};

const shapeClasses: Record<SelectShape, string> = {
  rounded: "rounded-xl",
  round: "rounded-full",
};

const triggerStateClasses: Record<TriggerState, string> = {
  default: "border-input",
  success: "border-success",
  error: "border-destructive ring-[3px] ring-destructive/15 focus-visible:border-destructive focus-visible:ring-destructive/25",
};

const toBase = (value: string | undefined) =>
  value === undefined ? undefined : value === "" ? null : value;

/* Item label discovery */

// Walks a children tree and records value -> label for every SelectItem, so
// the trigger can show a label instead of the raw value.
function collectItemLabels(node: React.ReactNode, out: ItemLabels): ItemLabels {
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { value?: unknown; children?: React.ReactNode };
    if (child.type === SelectItem) {
      if (typeof props.value === "string") out[props.value] = props.children;
      return;
    }
    if (props.children != null) collectItemLabels(props.children, out);
  });
  return out;
}

/* Root */

type BaseRootProps = BaseSelect.Root.Props<string, false>;

export interface SelectRootProps
  extends Omit<BaseRootProps, "value" | "defaultValue" | "onValueChange" | "items" | "multiple"> {
  /**
   * Element that replaces the default trigger, such as a Button. Render a
   * SelectValue inside it to show the current choice.
   */
  trigger?: React.ReactElement;
  /** Controlled value. */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /** Called with the newly chosen value. */
  onValueChange?: (value: string) => void;
  /** value -> label map. Read from SelectItem children when left out. */
  items?: ItemLabels;
}

function SelectRoot({
  trigger,
  value,
  defaultValue,
  onValueChange,
  items,
  children,
  ...props
}: SelectRootProps) {
  const labels = items ?? collectItemLabels(children, {});
  const handleChange = React.useCallback(
    (next: string | null) => onValueChange?.(next ?? ""),
    [onValueChange],
  );
  return (
    <BaseSelect.Root<string>
      items={labels}
      value={toBase(value)}
      defaultValue={toBase(defaultValue)}
      onValueChange={handleChange}
      {...props}
    >
      {trigger ? <BaseSelect.Trigger data-slot="select-trigger" render={trigger} /> : null}
      {children}
    </BaseSelect.Root>
  );
}

/* Trigger */

export type SelectTriggerProps = Omit<BaseSelect.Trigger.Props, "className"> & {
  className?: string;
  /** Height and text size. Defaults to md. */
  size?: SelectSize;
  /** Corner style. Defaults to rounded. */
  shape?: SelectShape;
  /** Validation look. */
  state?: TriggerState;
  /** Shows the value as plain text with no popup. */
  readOnly?: boolean;
};

// Last resort name: the string placeholder of a SelectValue child. Only used
// when nothing else can name the trigger (no aria-label, aria-labelledby, id
// that a <label for> could target, or surrounding Field).
function placeholderFrom(children: React.ReactNode): string | undefined {
  let found: string | undefined;
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return;
    const placeholder = (child.props as { placeholder?: unknown }).placeholder;
    if (typeof placeholder === "string") found = placeholder;
  });
  return found;
}

function SelectTrigger({
  className,
  size = "md",
  shape = "rounded",
  state = "default",
  readOnly = false,
  children,
  "aria-label": ariaLabel,
  ...props
}: SelectTriggerProps) {
  if (readOnly) {
    return (
      <output
        data-slot="select-trigger"
        data-readonly=""
        className={cn(
          "flex w-full items-center gap-1.5 bg-transparent text-foreground",
          triggerSizeClasses[size],
          shapeClasses[shape],
          className,
        )}
      >
        {children}
      </output>
    );
  }

  const labelledBy = (props as { "aria-labelledby"?: string })["aria-labelledby"];
  const inField = useFieldContextOptional() !== null;
  const canBeLabelled = Boolean(labelledBy || props.id || inField);
  return (
    <BaseSelect.Trigger
      data-slot="select-trigger"
      data-size={size}
      data-state={state}
      aria-label={ariaLabel ?? (canBeLabelled ? undefined : placeholderFrom(children))}
      aria-invalid={state === "error" || undefined}
      className={cn(
        "group/select flex w-full items-center justify-between gap-1.5 border bg-background text-foreground shadow-xs outline-none",
        "transition-[color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
        fieldFocusClasses,
        fieldInvalidClasses,
        "data-[popup-open]:border-foreground/30 data-[popup-open]:ring-[3px] data-[popup-open]:ring-foreground/[0.07] dark:data-[popup-open]:border-foreground/40 dark:data-[popup-open]:ring-foreground/10",
        "disabled:cursor-not-allowed disabled:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        "*:data-[slot=select-value]:flex *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5",
        "*:data-[slot=select-value]:truncate",
        triggerSizeClasses[size],
        shapeClasses[shape],
        triggerStateClasses[state],
        className,
      )}
      {...props}
    >
      {children}
      <BaseSelect.Icon
        render={
          <ChevronDown className="size-4 shrink-0 text-muted-foreground/80 transition-transform duration-200 ease-out group-data-[popup-open]/select:rotate-180 motion-reduce:transition-none" />
        }
      />
    </BaseSelect.Trigger>
  );
}

/* Value */

export interface SelectValueProps
  extends Omit<BaseSelect.Value.Props, "children" | "placeholder" | "className"> {
  className?: string;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Custom display. A function receives the current value. */
  children?: React.ReactNode | ((value: string | null) => React.ReactNode);
}

function SelectValue({ className, placeholder, children, ...props }: SelectValueProps) {
  return (
    <BaseSelect.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-start", className)}
      placeholder={
        placeholder && children == null ? (
          <span className="text-muted-foreground">{placeholder}</span>
        ) : undefined
      }
      {...props}
    >
      {children as BaseSelect.Value.Props["children"]}
    </BaseSelect.Value>
  );
}

/* Popup */

type PositionProps = Pick<
  BaseSelect.Positioner.Props,
  "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
>;

export type SelectPopupProps = Omit<BaseSelect.Popup.Props, "className"> &
  PositionProps & { className?: string };

function SelectPopup({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPopupProps) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        className="isolate z-50 outline-none"
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
      >
        <BaseSelect.Popup
          data-slot="select-popup"
          className={cn(
            "relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto",
            "rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none",
            "transition-[opacity,scale] duration-100 ease-out motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "data-[side=none]:data-[starting-style]:scale-100",
            className,
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <BaseSelect.List data-slot="select-list" className="scroll-my-1 p-1">
            {children}
          </BaseSelect.List>
          <SelectScrollDownButton />
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

/* Items and helpers */

export type SelectItemProps = Omit<BaseSelect.Item.Props, "className"> & { className?: string };

function SelectItem({ className, children, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 ps-2 pe-8 text-sm outline-none select-none",
        "transition-colors duration-75 ease-out motion-reduce:transition-none",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <BaseSelect.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
        <Check aria-hidden="true" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export type SelectGroupProps = Omit<BaseSelect.Group.Props, "className"> & { className?: string };

function SelectGroup({ className, ...props }: SelectGroupProps) {
  return <BaseSelect.Group data-slot="select-group" className={cn("scroll-my-1", className)} {...props} />;
}

export type SelectGroupLabelProps = Omit<BaseSelect.GroupLabel.Props, "className"> & {
  className?: string;
};

function SelectGroupLabel({ className, ...props }: SelectGroupLabelProps) {
  return (
    <BaseSelect.GroupLabel
      data-slot="select-group-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

export type SelectSeparatorProps = Omit<BaseSelect.Separator.Props, "className"> & {
  className?: string;
};

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return (
    <BaseSelect.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

const scrollArrowClass =
  "z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4";

function SelectScrollUpButton({ className, ...props }: Omit<BaseSelect.ScrollUpArrow.Props, "className"> & { className?: string }) {
  return (
    <BaseSelect.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(scrollArrowClass, "top-0", className)}
      {...props}
    >
      <ChevronUp aria-hidden="true" />
    </BaseSelect.ScrollUpArrow>
  );
}

function SelectScrollDownButton({ className, ...props }: Omit<BaseSelect.ScrollDownArrow.Props, "className"> & { className?: string }) {
  return (
    <BaseSelect.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(scrollArrowClass, "bottom-0", className)}
      {...props}
    >
      <ChevronDown aria-hidden="true" />
    </BaseSelect.ScrollDownArrow>
  );
}

/* Convenience Select */

export interface SelectProps extends FieldShortcutProps {
  /** Text shown while nothing is selected. Also the fallback accessible name. */
  placeholder?: string;
  /** Height and text size. Defaults to md. */
  size?: SelectSize;
  /** Corner style. Defaults to rounded. */
  shape?: SelectShape;
  /** Shows the selected label as plain text with no popup. */
  readOnly?: boolean;
  /** Controlled value. */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /** Called with the newly chosen value. */
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  /** SelectItem elements. */
  children: React.ReactNode;
  /** Class for the trigger. */
  className?: string;
  /** Form field name. */
  name?: string;
  /** Id for the trigger. */
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

function Select({
  placeholder,
  size = "md",
  shape = "rounded",
  readOnly = false,
  value,
  defaultValue,
  onValueChange,
  disabled,
  children,
  className,
  name,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: SelectProps) {
  const [field] = splitFieldProps(rest);
  const labels = collectItemLabels(children, {});

  const render = (fieldProps: {
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
    state?: string;
  }) => {
    if (readOnly) {
      const current = value ?? defaultValue ?? "";
      return (
        <SelectTrigger readOnly size={size} shape={shape} className={className}>
          {current ? labels[current] ?? current : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </SelectTrigger>
      );
    }
    return (
      <SelectRoot
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
        required={field.required}
        items={labels}
      >
        <SelectTrigger
          id={id ?? fieldProps.id}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy ?? fieldProps["aria-describedby"]}
          size={size}
          shape={shape}
          state={fieldProps.state === "destructive" ? "error" : "default"}
          className={className}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectPopup>{children}</SelectPopup>
      </SelectRoot>
    );
  };

  if (!needsFieldShell(field)) return render({});
  return (
    <FieldShell field={field} disabled={disabled}>
      {(fieldProps) => render(fieldProps)}
    </FieldShell>
  );
}

SelectRoot.displayName = "SelectRoot";
SelectTrigger.displayName = "Select.Trigger";
SelectValue.displayName = "Select.Value";
SelectPopup.displayName = "Select.Popup";
SelectItem.displayName = "Select.Item";
SelectGroup.displayName = "Select.Group";
SelectGroupLabel.displayName = "Select.GroupLabel";
SelectSeparator.displayName = "Select.Separator";
SelectScrollUpButton.displayName = "Select.ScrollUpButton";
SelectScrollDownButton.displayName = "Select.ScrollDownButton";
Select.displayName = "Select";

/** Compound form: SelectCompound.Root, .Trigger, .Value, .Popup, .Item, ... */
const SelectCompound = Object.assign(SelectRoot, {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Popup: SelectPopup,
  Item: SelectItem,
  Group: SelectGroup,
  GroupLabel: SelectGroupLabel,
  Separator: SelectSeparator,
  ScrollUpButton: SelectScrollUpButton,
  ScrollDownButton: SelectScrollDownButton,
});

export {
  Select,
  SelectCompound,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectPopup,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
