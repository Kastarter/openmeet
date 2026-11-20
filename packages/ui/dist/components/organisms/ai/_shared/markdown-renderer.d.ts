import * as React from 'react';
import type { MarkdownVariant } from './types';
export type { MarkdownVariant } from './types';
export interface MarkdownRendererProps {
    /** Markdown content to render */
    children: string;
    /** Additional class name */
    className?: string;
    /** Color variant — 'inverted' for white text on colored backgrounds */
    variant?: MarkdownVariant;
}
declare const MarkdownRenderer: React.MemoExoticComponent<({ children, className, variant, }: MarkdownRendererProps) => React.JSX.Element>;
export { MarkdownRenderer };
