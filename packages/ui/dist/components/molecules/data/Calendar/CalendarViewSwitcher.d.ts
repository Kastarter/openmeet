import type * as React from 'react';
import type { CalendarViewType } from './types';
interface CalendarViewSwitcherProps {
    view?: CalendarViewType;
    onViewChange?: (view: CalendarViewType) => void;
    className?: string;
}
export declare function CalendarViewSwitcher({ view: viewProp, onViewChange: onViewChangeProp, className, }: CalendarViewSwitcherProps): React.JSX.Element;
export declare namespace CalendarViewSwitcher {
    var displayName: string;
}
export {};
