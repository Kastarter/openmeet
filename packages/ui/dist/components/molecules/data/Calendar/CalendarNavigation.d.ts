import type * as React from 'react';
export interface CalendarNavigationProps {
    onOpenPicker?: () => void;
    className?: string;
}
export declare function CalendarNavigation({ onOpenPicker, className, }: CalendarNavigationProps): React.JSX.Element;
export declare namespace CalendarNavigation {
    var displayName: string;
}
