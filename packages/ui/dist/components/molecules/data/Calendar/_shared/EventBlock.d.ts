import * as React from 'react';
import type { CalendarEvent, EventColor } from '../types';
export declare const eventBlockVariants: (props?: ({
    color?: EventColor | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
interface EventBlockProps {
    event: CalendarEvent;
    top: number;
    height: number;
    onClick?: (event: CalendarEvent) => void;
    onMoveStart?: (e: React.PointerEvent) => void;
    onResizeStart?: (e: React.PointerEvent) => void;
    className?: string;
    style?: React.CSSProperties;
}
export declare function EventBlock({ event, top, height, onClick, onMoveStart, onResizeStart, className, style, }: EventBlockProps): React.JSX.Element;
export declare namespace EventBlock {
    var displayName: string;
}
export {};
