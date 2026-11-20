import * as React from 'react';
export interface AIMermaidDiagramProps {
    /** Mermaid diagram definition */
    code: string;
    /** Theme - follows design system */
    theme?: 'light' | 'dark' | 'auto';
    /** Optional caption below diagram */
    caption?: string;
    /** Allow pan/zoom for complex diagrams */
    interactive?: boolean;
    /** Max height before scrolling */
    maxHeight?: number;
    /** Additional class name */
    className?: string;
}
declare function AIMermaidDiagram({ code, theme, caption, interactive, maxHeight, className, }: AIMermaidDiagramProps): React.JSX.Element;
declare namespace AIMermaidDiagram {
    var displayName: string;
}
export { AIMermaidDiagram };
export default AIMermaidDiagram;
