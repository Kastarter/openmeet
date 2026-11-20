import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import * as React from 'react';
export interface SwitchProps extends SwitchPrimitive.Root.Props {
    size?: 'sm' | 'md';
}
declare const Switch: React.ForwardRefExoticComponent<Omit<SwitchProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
export { Switch };
