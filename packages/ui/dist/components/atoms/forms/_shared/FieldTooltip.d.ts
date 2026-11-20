import * as React from 'react';
export interface FieldTooltipProps {
    content: React.ReactNode;
}
/**
 * Lightweight CSS-only tooltip for field hints.
 * Uses Tailwind group-hover instead of floating-ui to avoid pulling
 * the heavy @floating-ui chain into every smart form component.
 */
declare function FieldTooltip({ content }: FieldTooltipProps): React.JSX.Element;
declare namespace FieldTooltip {
    var displayName: string;
}
export { FieldTooltip };
