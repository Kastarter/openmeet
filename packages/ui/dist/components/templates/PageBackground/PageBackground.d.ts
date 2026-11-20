export interface PageBackgroundProps {
    /** Pattern type - grid (straight lines) or circular (concentric rounded squares) */
    pattern: 'grid' | 'circular';
    /** Vertical offset from top - controls where pattern centers
     * 'top' = -260px (standalone route default)
     * 'center' = -384px (pattern center at container top)
     * 'icon-center' = centers pattern in its positioned container
     * number = custom pixel offset
     */
    offset?: 'top' | 'center' | 'icon-center' | number;
    /** Optional className for customization */
    className?: string;
}
declare function PageBackground({ pattern, offset, className, }: PageBackgroundProps): import("react").JSX.Element;
declare namespace PageBackground {
    var displayName: string;
}
export { PageBackground };
