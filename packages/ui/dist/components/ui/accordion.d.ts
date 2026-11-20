import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import * as React from 'react';
declare function Accordion({ className, keepMounted, ...props }: AccordionPrimitive.Root.Props): React.JSX.Element;
declare namespace Accordion {
    var displayName: string;
}
declare function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props): React.JSX.Element;
declare namespace AccordionItem {
    var displayName: string;
}
declare function AccordionTrigger({ className, children, id, 'aria-controls': ariaControls, ...props }: AccordionPrimitive.Trigger.Props): React.JSX.Element;
declare namespace AccordionTrigger {
    var displayName: string;
}
declare function AccordionContent({ className, children, id, 'aria-labelledby': ariaLabelledBy, ...props }: AccordionPrimitive.Panel.Props): React.JSX.Element;
declare namespace AccordionContent {
    var displayName: string;
}
declare const AccordionNamespace: typeof Accordion & {
    Item: typeof AccordionItem;
    Trigger: typeof AccordionTrigger;
    Content: typeof AccordionContent;
};
export { AccordionContent, AccordionItem, AccordionNamespace as Accordion, AccordionTrigger, };
