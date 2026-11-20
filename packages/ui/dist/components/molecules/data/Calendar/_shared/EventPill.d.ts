import type * as React from 'react';
import type { CalendarEvent, EventColor } from '../types';
export declare const eventPillVariants: (props?: ({
    color?: EventColor | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
interface EventPillProps {
    event: CalendarEvent;
    onClick?: (event: CalendarEvent) => void;
    className?: string;
    style?: React.CSSProperties;
}
export declare function EventPill({ event, onClick, className, style, }: EventPillProps): React.JSX.Element;
export declare namespace EventPill {
    var displayName: string;
}
export {};
