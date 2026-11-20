import type * as React from 'react';
export interface CalendarSearchProps {
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    className?: string;
}
export declare function CalendarSearch({ value, onChange, placeholder, className, }: CalendarSearchProps): React.JSX.Element;
export declare namespace CalendarSearch {
    var displayName: string;
}
