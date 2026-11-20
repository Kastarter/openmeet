import * as React from 'react';
import type { CalendarEvent } from '../types';
interface EventDetailPanelProps {
    onEventCopy?: (event: CalendarEvent) => void;
    onEventDelete?: (event: CalendarEvent) => void;
    onEventEdit?: (event: CalendarEvent) => void;
    className?: string;
}
export declare function EventDetailPanel({ onEventCopy, onEventDelete, onEventEdit, className, }: EventDetailPanelProps): React.JSX.Element | null;
export declare namespace EventDetailPanel {
    var displayName: string;
}
export {};
