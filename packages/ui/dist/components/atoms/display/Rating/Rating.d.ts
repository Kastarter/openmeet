import * as React from 'react';
type RatingRootProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'children' | 'color' | 'onChange'>;
export interface RatingProps extends RatingRootProps {
    value: number;
    onChange?: (value: number) => void;
    max?: number;
    size?: 'sm' | 'md' | 'lg';
    color?: 'warning' | 'primary';
    readOnly?: boolean;
    name?: string;
    className?: string;
}
declare function Rating({ value, onChange, max, size, color, readOnly, name, className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, onMouseLeave, ...props }: RatingProps): React.JSX.Element;
declare namespace Rating {
    var displayName: string;
}
export { Rating };
