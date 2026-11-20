import * as React from 'react';
import { type FieldProps } from '@/components/atoms/forms/_shared';
type NumberInputState = 'default' | 'success' | 'destructive';
interface NumberInputBaseProps extends Omit<React.ComponentProps<'input'>, 'size' | 'onChange' | 'value' | 'defaultValue'> {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    variant?: 'default' | 'verticalButtons' | 'horizontalButtons' | 'stretchedButtons' | 'mini';
    size?: 'sm' | 'md' | 'lg';
    state?: NumberInputState;
    destructive?: boolean;
}
export interface NumberInputProps extends NumberInputBaseProps, FieldProps {
}
declare const NumberInput: React.ForwardRefExoticComponent<Omit<NumberInputProps, "ref"> & React.RefAttributes<HTMLInputElement>>;
export { NumberInput };
