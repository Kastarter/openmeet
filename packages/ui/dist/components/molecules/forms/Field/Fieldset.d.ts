import * as React from 'react';
export interface FieldsetProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'children'> {
    legend?: string;
    description?: string;
    children?: React.ReactNode;
}
declare const Fieldset: React.ForwardRefExoticComponent<FieldsetProps & React.RefAttributes<HTMLFieldSetElement>>;
export { Fieldset };
