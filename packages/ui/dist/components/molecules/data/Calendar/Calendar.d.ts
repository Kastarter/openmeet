import * as React from 'react';
import { useCalendarContext } from './CalendarContext';
import type { CalendarProps } from './types';
export { useCalendarContext };
export declare function Calendar({ events, selectedDate: controlledDate, onDateSelect, view: controlledView, onViewChange, weekStartsOn, className, children, onEventClick, onEventCopy, onEventDelete, onEventEdit, onEventCreate, onEventDrag, onEventResize, searchQuery, onSearchChange, onOpenPicker, onAddEvent, onExpand, onClose, snapInterval, autoScrollToNow, initialScrollHour, currentTime, showCurrentTimeMarker, }: CalendarProps): React.JSX.Element;
export declare namespace Calendar {
    var displayName: string;
}
