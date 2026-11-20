import { CollapsibleContent, Collapsible as CollapsibleRoot, CollapsibleTrigger } from '@/components/ui/collapsible';
/**
 * Collapsible component with dot notation for compound parts.
 *
 * @example
 * ```tsx
 * <Collapsible>
 *   <Collapsible.Trigger>Toggle</Collapsible.Trigger>
 *   <Collapsible.Content>
 *     Content that can be collapsed
 *   </Collapsible.Content>
 * </Collapsible>
 * ```
 */
declare const Collapsible: typeof CollapsibleRoot & {
    Root: typeof CollapsibleRoot;
    Trigger: typeof CollapsibleTrigger;
    Content: typeof CollapsibleContent;
};
export { Collapsible, CollapsibleContent, CollapsibleTrigger };
