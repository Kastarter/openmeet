import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
declare function TooltipProvider({ delay, ...props }: TooltipPrimitive.Provider.Props): import("react").JSX.Element;
declare namespace TooltipProvider {
    var displayName: string;
}
declare function Tooltip({ ...props }: TooltipPrimitive.Root.Props): import("react").JSX.Element;
declare namespace Tooltip {
    var displayName: string;
}
declare function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props): import("react").JSX.Element;
declare namespace TooltipTrigger {
    var displayName: string;
}
declare function TooltipPopup({ className, side, sideOffset, align, alignOffset, children, ...props }: TooltipPrimitive.Popup.Props & Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>): import("react").JSX.Element;
declare namespace TooltipPopup {
    var displayName: string;
}
export { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger };
