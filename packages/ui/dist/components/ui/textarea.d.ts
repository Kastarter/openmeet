import * as React from 'react';
import { type InputState } from '@/components/ui/input';
export declare const textareaBaseStyles = "border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-xl border bg-custom-background-input-30 px-3.5 py-1.5 text-base shadow-xs transition-[color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none not-disabled:hover:border-ring/50 focus-visible:ring-[3px] aria-invalid:ring-[3px] md:text-sm placeholder:text-muted-foreground flex field-sizing-content min-h-16 w-full outline-none disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-muted read-only:cursor-default disabled:read-only:opacity-100 disabled:read-only:border-border";
export interface TextareaProps extends React.ComponentProps<'textarea'> {
    /** Visual state of the textarea (default, success, destructive) */
    state?: InputState;
    /** Whether to show an outline/border variant */
    hasOutline?: boolean;
    /** Text direction for RTL support. Use 'auto' for automatic detection based on content. */
    dir?: 'ltr' | 'rtl' | 'auto';
}
declare const Textarea: React.ForwardRefExoticComponent<Omit<TextareaProps, "ref"> & React.RefAttributes<HTMLTextAreaElement>>;
export { Textarea };
