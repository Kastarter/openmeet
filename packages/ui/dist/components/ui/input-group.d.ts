import { type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { Button } from '@/components/atoms/buttons/Button';
import { type InputProps } from '@/components/ui/input';
import { type TextareaProps } from '@/components/ui/textarea';
declare function InputGroup({ className, ...props }: React.ComponentProps<'div'>): React.JSX.Element;
declare namespace InputGroup {
    var displayName: string;
}
declare const inputGroupAddonVariants: (props?: ({
    align?: "inline-end" | "inline-start" | "block-end" | "block-start" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function InputGroupAddon({ className, align, ...props }: React.ComponentProps<'div'> & VariantProps<typeof inputGroupAddonVariants>): React.JSX.Element;
declare namespace InputGroupAddon {
    var displayName: string;
}
declare const inputGroupButtonVariants: (props?: ({
    size?: "xs" | "sm" | "icon-xs" | "icon-sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function InputGroupButton({ className, type, appearance, variant, size, ...props }: Omit<React.ComponentProps<typeof Button>, 'size' | 'type'> & VariantProps<typeof inputGroupButtonVariants> & {
    type?: 'button' | 'submit' | 'reset';
}): React.JSX.Element;
declare namespace InputGroupButton {
    var displayName: string;
}
declare function InputGroupText({ className, ...props }: React.ComponentProps<'span'>): React.JSX.Element;
declare namespace InputGroupText {
    var displayName: string;
}
declare function InputGroupInput({ className, ...props }: InputProps): React.JSX.Element;
declare namespace InputGroupInput {
    var displayName: string;
}
declare function InputGroupTextarea({ className, ...props }: TextareaProps): React.JSX.Element;
declare namespace InputGroupTextarea {
    var displayName: string;
}
export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea, };
