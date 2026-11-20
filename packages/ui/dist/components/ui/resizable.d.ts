import type * as React from 'react';
import * as ResizablePrimitive from 'react-resizable-panels';
declare function ResizablePanelGroup({ className, ...props }: React.ComponentProps<typeof ResizablePrimitive.Group>): React.JSX.Element;
declare namespace ResizablePanelGroup {
    var displayName: string;
}
declare function ResizablePanel({ ...props }: React.ComponentProps<typeof ResizablePrimitive.Panel>): React.JSX.Element;
declare namespace ResizablePanel {
    var displayName: string;
}
declare function ResizableHandle({ withHandle, className, ...props }: React.ComponentProps<typeof ResizablePrimitive.Separator> & {
    withHandle?: boolean;
}): React.JSX.Element;
declare namespace ResizableHandle {
    var displayName: string;
}
export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
