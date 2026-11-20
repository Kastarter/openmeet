import type * as React from 'react';
import type { CalendarContentProps } from './types';
export declare function CalendarContent({ view: viewProp, onEventClick, onMoreEventsClick, onEventCopy, onEventDelete, onEventEdit, onEventCreate, onEventDrag, onEventResize, startHour, endHour, maxEventsPerCell, snapInterval, autoScrollToNow, initialScrollHour, currentTime, showCurrentTimeMarker, }: CalendarContentProps): React.JSX.Element;
export declare namespace CalendarContent {
    var displayName: string;
}
