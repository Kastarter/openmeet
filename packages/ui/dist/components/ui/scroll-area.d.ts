import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
declare function ScrollArea({ className, children, ...props }: ScrollAreaPrimitive.Root.Props): import("react").JSX.Element;
declare namespace ScrollArea {
    var displayName: string;
}
declare function ScrollBar({ className, orientation, ...props }: ScrollAreaPrimitive.Scrollbar.Props): import("react").JSX.Element;
declare namespace ScrollBar {
    var displayName: string;
}
export { ScrollArea, ScrollBar };
