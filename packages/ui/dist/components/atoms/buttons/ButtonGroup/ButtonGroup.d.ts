import type { VariantProps } from 'class-variance-authority';
import { ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants as primitiveButtonGroupVariants } from '@/components/ui/button-group';
type ButtonGroupVariantProps = VariantProps<typeof primitiveButtonGroupVariants>;
declare function buttonGroupVariants({ shape, ...variants }?: ButtonGroupVariantProps): string;
export interface ButtonGroupProps extends React.ComponentProps<'div'> {
    orientation?: ButtonGroupVariantProps['orientation'];
    shape?: ButtonGroupVariantProps['shape'];
}
declare function ButtonGroup({ shape, ...props }: ButtonGroupProps): React.ReactElement;
declare namespace ButtonGroup {
    var displayName: string;
}
/**
 * ButtonGroup component with dot notation for compound parts.
 *
 * @example
 * ```tsx
 * <ButtonGroup aria-label="Text formatting">
 *   <Button>Button 1</Button>
 *   <ButtonGroup.Separator />
 *   <Button>Button 2</Button>
 * </ButtonGroup>
 * ```
 */
declare const ButtonGroupCompound: typeof ButtonGroup & {
    Root: typeof ButtonGroup;
    Separator: typeof ButtonGroupSeparator;
    Text: typeof ButtonGroupText;
};
export { ButtonGroupCompound as ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants, };
