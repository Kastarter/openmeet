import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import * as React from 'react';
type CheckboxSize = 'sm' | 'md' | 'lg';
export type CheckboxProps = CheckboxPrimitive.Root.Props & {
    size?: CheckboxSize;
};
declare const Checkbox: React.ForwardRefExoticComponent<Omit<CheckboxProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
export { Checkbox };
