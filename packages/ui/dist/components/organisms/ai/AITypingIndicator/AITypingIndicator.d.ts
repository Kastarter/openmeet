export interface AITypingIndicatorProps {
    /** Size of dots: 'sm' (3px), 'md' (4px default), 'lg' (6px) */
    size?: 'sm' | 'md' | 'lg';
    /** Dot color - defaults to fg-quaternary token */
    color?: string;
    /** Animation speed in ms (default: 1400ms for full cycle) */
    speed?: number;
    /** Additional className */
    className?: string;
}
declare function AITypingIndicator({ size, color, speed, className, }: AITypingIndicatorProps): import("react").JSX.Element;
declare namespace AITypingIndicator {
    var displayName: string;
}
export { AITypingIndicator };
