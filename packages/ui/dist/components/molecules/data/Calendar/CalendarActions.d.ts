import type * as React from 'react';
export interface CalendarActionsProps {
    onAddEvent?: () => void;
    onExpand?: () => void;
    onClose?: () => void;
    className?: string;
}
export declare function CalendarActions({ onAddEvent, onExpand, onClose, className, }: CalendarActionsProps): React.JSX.Element;
export declare namespace CalendarActions {
    var displayName: string;
}
