"use client";

import * as React from "react";

import { cn } from "../lib/utils";

/*
 * Field groups a label, a control, and helper or error text, and wires the
 * ids and aria attributes between them.
 *
 * Compound usage:
 *   <Field state="destructive" required>
 *     <Field.Top><Field.Label required>Email</Field.Label></Field.Top>
 *     <Field.Control>{(props) => <Input {...props} />}</Field.Control>
 *     <Field.Bottom><Field.Error>Required</Field.Error></Field.Bottom>
 *   </Field>
 *
 * Form controls in this package also accept a short set of field props
 * (label, description, error, ...) and build this layout themselves.
 */

export type FieldState = "default" | "success" | "destructive";
type FieldLayout = "stacked" | "inline";

interface FieldContextValue {
  id: string;
  descriptionId: string;
  errorId: string;
  state: FieldState;
  disabled?: boolean;
  required?: boolean;
  layout: FieldLayout;
  hasDescription: boolean;
  hasError: boolean;
  setHasDescription: (value: boolean) => void;
  setHasError: (value: boolean) => void;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/** Returns the surrounding Field context, or null when used standalone. */
export function useFieldContextOptional(): FieldContextValue | null {
  return React.useContext(FieldContext);
}

export interface FieldControlRenderProps {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  "aria-required"?: true;
  disabled?: boolean;
  required?: boolean;
  state?: FieldState;
}

function controlPropsFrom(ctx: FieldContextValue): FieldControlRenderProps {
  const describedBy = [
    ctx.hasDescription ? ctx.descriptionId : null,
    ctx.hasError ? ctx.errorId : null,
  ]
    .filter(Boolean)
    .join(" ");
  return {
    id: ctx.id,
    "aria-invalid": ctx.state === "destructive" ? true : undefined,
    "aria-describedby": describedBy || undefined,
    "aria-required": ctx.required ? true : undefined,
    disabled: ctx.disabled,
    required: ctx.required,
    state: ctx.state,
  };
}

/** Props a custom control can spread to join the surrounding Field. Empty outside a Field. */
export function useFieldControlProps(): Partial<FieldControlRenderProps> {
  const ctx = React.useContext(FieldContext);
  return ctx ? controlPropsFrom(ctx) : {};
}

// Lets Description and Error tell the root they are mounted, so the
// control only points aria-describedby at ids that exist.
function useRegister(setter: ((value: boolean) => void) | undefined, active: boolean) {
  React.useLayoutEffect(() => {
    if (!setter || !active) return;
    setter(true);
    return () => setter(false);
  }, [setter, active]);
}

/* Root */

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  layout?: FieldLayout;
  state?: FieldState;
  disabled?: boolean;
  required?: boolean;
  children: React.ReactNode;
}

function FieldRoot({
  layout = "stacked",
  state = "default",
  disabled,
  required,
  className,
  children,
  id: idProp,
  ...props
}: FieldProps) {
  const autoId = React.useId();
  const baseId = idProp ?? `field${autoId.replace(/:/g, "")}`;
  const [hasDescription, setHasDescription] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const value = React.useMemo<FieldContextValue>(
    () => ({
      id: `${baseId}-control`,
      descriptionId: `${baseId}-description`,
      errorId: `${baseId}-error`,
      state,
      disabled,
      required,
      layout,
      hasDescription,
      hasError,
      setHasDescription,
      setHasError,
    }),
    [baseId, state, disabled, required, layout, hasDescription, hasError],
  );

  return (
    <FieldContext.Provider value={value}>
      <div
        data-slot="field"
        data-state={state}
        data-layout={layout}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "flex w-full",
          layout === "stacked" ? "flex-col gap-1.5" : "flex-row items-start gap-2",
          disabled && "opacity-60",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </FieldContext.Provider>
  );
}

/* Rows */

export type FieldTopProps = React.HTMLAttributes<HTMLDivElement>;

function FieldTop({ className, ...props }: FieldTopProps) {
  return (
    <div
      data-slot="field-top"
      className={cn("flex items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

export type FieldTopRightProps = React.HTMLAttributes<HTMLSpanElement>;

function FieldTopRight({ className, ...props }: FieldTopRightProps) {
  return (
    <span
      data-slot="field-top-right"
      className={cn("text-xs leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export type FieldBottomProps = React.HTMLAttributes<HTMLDivElement>;

function FieldBottom({ className, ...props }: FieldBottomProps) {
  return (
    <div
      data-slot="field-bottom"
      className={cn("flex items-start justify-between gap-2", className)}
      {...props}
    />
  );
}

export type FieldBottomRightProps = React.HTMLAttributes<HTMLSpanElement>;

function FieldBottomRight({ className, ...props }: FieldBottomRightProps) {
  return (
    <span
      data-slot="field-bottom-right"
      className={cn("ms-auto shrink-0 text-xs leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

/* Label */

export interface FieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  labelIcon?: React.ReactNode;
}

function FieldLabel({ className, required, labelIcon, children, htmlFor, ...props }: FieldLabelProps) {
  const ctx = React.useContext(FieldContext);
  const showRequired = required ?? ctx?.required;
  return (
    <label
      data-slot="field-label"
      htmlFor={htmlFor ?? ctx?.id}
      className={cn("text-sm leading-5 font-medium text-foreground", className)}
      {...props}
    >
      {children}
      {showRequired ? (
        <span aria-hidden="true" className="ms-0.5 text-destructive">
          *
        </span>
      ) : null}
      {labelIcon ? (
        <span className="ms-1 inline-flex align-middle text-muted-foreground">{labelIcon}</span>
      ) : null}
    </label>
  );
}

/* Control */

export interface FieldControlProps {
  children: (props: FieldControlRenderProps) => React.ReactNode;
}

function FieldControl({ children }: FieldControlProps): React.ReactNode {
  const ctx = React.useContext(FieldContext);
  // Outside a Field there is nothing to wire, so the control gets no extra props.
  if (!ctx) return children({} as FieldControlRenderProps);
  return children(controlPropsFrom(ctx));
}

/* Helper and error text */

export type FieldDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

function FieldDescription({ className, id, ...props }: FieldDescriptionProps) {
  const ctx = React.useContext(FieldContext);
  useRegister(ctx?.setHasDescription, !id);
  return (
    <p
      data-slot="field-description"
      id={id ?? ctx?.descriptionId}
      className={cn("text-sm leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface FieldErrorProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
}

function FieldError({ className, id, children, ...props }: FieldErrorProps) {
  const ctx = React.useContext(FieldContext);
  const visible = children != null && children !== false && children !== "";
  useRegister(ctx?.setHasError, visible && !id);
  if (!visible) return null;
  return (
    <span
      data-slot="field-error"
      id={id ?? ctx?.errorId}
      role="alert"
      className={cn("text-sm leading-5 font-normal text-destructive", className)}
      {...props}
    >
      {children}
    </span>
  );
}

FieldRoot.displayName = "Field";
FieldTop.displayName = "Field.Top";
FieldTopRight.displayName = "Field.TopRight";
FieldLabel.displayName = "Field.Label";
FieldControl.displayName = "Field.Control";
FieldBottom.displayName = "Field.Bottom";
FieldBottomRight.displayName = "Field.BottomRight";
FieldDescription.displayName = "Field.Description";
FieldError.displayName = "Field.Error";

const Field = Object.assign(FieldRoot, {
  Root: FieldRoot,
  Top: FieldTop,
  TopRight: FieldTopRight,
  Label: FieldLabel,
  Control: FieldControl,
  Bottom: FieldBottom,
  BottomRight: FieldBottomRight,
  Description: FieldDescription,
  Error: FieldError,
});

/* Shortcut props shared by the form controls */

/** Props a form control accepts to wrap itself in a Field. */
export interface FieldShortcutProps {
  /** Label text above the control. */
  label?: React.ReactNode;
  /** Shows a required marker on the label. */
  required?: boolean;
  /** Icon after the label text. */
  labelIcon?: React.ReactNode;
  /** Content at the top right, such as "Optional". */
  topRight?: React.ReactNode;
  /** Helper text under the control. Hidden while an error shows. */
  description?: React.ReactNode;
  /** Content at the bottom right, such as a character count. */
  bottomRight?: React.ReactNode;
  /** Error text. Also switches the field to the destructive state. */
  error?: string;
  /** Class for the field wrapper, not the control. */
  fieldClassName?: string;
}

const SHORTCUT_KEYS = [
  "label",
  "required",
  "labelIcon",
  "topRight",
  "description",
  "bottomRight",
  "error",
  "fieldClassName",
] as const;

/** Splits field shortcut props away from the props meant for the control. */
export function splitFieldProps<T extends FieldShortcutProps>(
  props: T,
): [FieldShortcutProps, Omit<T, keyof FieldShortcutProps>] {
  const field: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if ((SHORTCUT_KEYS as readonly string[]).includes(key)) field[key] = value;
    else rest[key] = value;
  }
  return [field as FieldShortcutProps, rest as Omit<T, keyof FieldShortcutProps>];
}

/** True when any shortcut prop that needs the Field layout is set. */
export function needsFieldShell(field: FieldShortcutProps): boolean {
  return Boolean(
    field.label ||
      field.labelIcon ||
      field.topRight ||
      field.description ||
      field.bottomRight ||
      field.error ||
      field.fieldClassName,
  );
}

interface FieldShellProps {
  field: FieldShortcutProps;
  state?: FieldState;
  disabled?: boolean;
  children: (props: FieldControlRenderProps) => React.ReactNode;
}

/** Builds the standard label / control / helper layout from shortcut props. */
export function FieldShell({ field, state, disabled, children }: FieldShellProps) {
  const resolvedState: FieldState = field.error ? "destructive" : (state ?? "default");
  const hasTop = field.label || field.topRight;
  const hasBottom = field.error || field.description || field.bottomRight;
  return (
    <FieldRoot
      className={field.fieldClassName}
      disabled={disabled}
      required={field.required}
      state={resolvedState}
    >
      {hasTop ? (
        <FieldTop>
          {field.label ? (
            <FieldLabel labelIcon={field.labelIcon} required={field.required}>
              {field.label}
            </FieldLabel>
          ) : (
            <span />
          )}
          {field.topRight ? <FieldTopRight>{field.topRight}</FieldTopRight> : null}
        </FieldTop>
      ) : null}
      <FieldControl>{children}</FieldControl>
      {hasBottom ? (
        <FieldBottom>
          {field.error ? (
            <FieldError>{field.error}</FieldError>
          ) : field.description ? (
            <FieldDescription>{field.description}</FieldDescription>
          ) : null}
          {field.bottomRight ? <FieldBottomRight>{field.bottomRight}</FieldBottomRight> : null}
        </FieldBottom>
      ) : null}
    </FieldRoot>
  );
}

export {
  Field,
  FieldBottom,
  FieldBottomRight,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTop,
  FieldTopRight,
};
