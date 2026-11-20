import * as React from 'react';
import type { CalendarEvent } from '../types';
interface DayColumnProps {
    date: Date;
    events: CalendarEvent[];
    /** Pre-filtered events for this day (avoids re-filtering from full list) */
    dayEvents?: CalendarEvent[];
    startHour: number;
    endHour: number;
    onEventClick?: (event: CalendarEvent) => void;
    columnIndex?: number;
    className?: string;
}
export declare function DayColumn({ date, events, dayEvents: dayEventsProp, startHour, endHour, onEventClick, columnIndex, className, }: DayColumnProps): React.JSX.Element;
export declare namespace DayColumn {
    var displayName: string;
}
export {};
