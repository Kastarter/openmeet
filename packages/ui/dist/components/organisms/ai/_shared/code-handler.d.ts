import * as React from 'react';
import type { MarkdownVariant } from './types';
declare function LazyLoadingSkeleton(): React.JSX.Element;
declare function createCodeComponent(variant?: MarkdownVariant): React.FC<{
    className?: string;
    children?: React.ReactNode;
}>;
export { createCodeComponent, LazyLoadingSkeleton };
