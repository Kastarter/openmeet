import type * as React from 'react';
interface CurrentTimeMarkerProps {
    top: number;
    now: Date;
    showLabel?: boolean;
}
export declare function CurrentTimeMarker({ top, now, showLabel, }: CurrentTimeMarkerProps): React.JSX.Element;
export declare namespace CurrentTimeMarker {
    var displayName: string;
}
export {};
