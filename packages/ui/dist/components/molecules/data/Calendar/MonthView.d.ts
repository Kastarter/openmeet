import * as React from 'react';
import type { CalendarEvent } from './types';
interface MonthViewProps {
    onEventClick?: (event: CalendarEvent) => void;
    onMoreEventsClick?: (date: Date, events: CalendarEvent[]) => void;
    maxEventsPerCell?: number;
}
export declare function MonthView({ onEventClick, onMoreEventsClick, maxEventsPerCell, }: MonthViewProps): React.JSX.Element;
export declare namespace MonthView {
    var displayName: string;
}
export {};
