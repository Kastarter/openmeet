import * as React from 'react';
interface TimeGridProps {
    startHour: number;
    endHour: number;
    children: React.ReactNode;
    className?: string;
    autoScrollToNow?: boolean;
    initialScrollHour?: number;
}
declare const HOUR_HEIGHT = 96;
export { HOUR_HEIGHT };
export declare function TimeGrid({ startHour, endHour, children, className, autoScrollToNow, initialScrollHour, }: TimeGridProps): React.JSX.Element;
export declare namespace TimeGrid {
    var displayName: string;
}
