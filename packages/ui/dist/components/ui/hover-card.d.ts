import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';
declare function HoverCard({ ...props }: PreviewCardPrimitive.Root.Props): import("react").JSX.Element;
declare namespace HoverCard {
    var displayName: string;
}
declare function HoverCardTrigger({ ...props }: PreviewCardPrimitive.Trigger.Props): import("react").JSX.Element;
declare namespace HoverCardTrigger {
    var displayName: string;
}
declare function HoverCardPopup({ className, side, sideOffset, align, alignOffset, ...props }: PreviewCardPrimitive.Popup.Props & Pick<PreviewCardPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>): import("react").JSX.Element;
declare namespace HoverCardPopup {
    var displayName: string;
}
export { HoverCard, HoverCardPopup, HoverCardTrigger };
