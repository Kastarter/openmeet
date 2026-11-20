import * as React from 'react';
export interface AppShellContentProps extends React.ComponentProps<'div'> {
}
/**
 * Card wrapper providing Figma-designed visual treatment for panel content.
 * Solid background, shadow-sm elevation, rounded corners, subtle border.
 *
 * In connected mode, reads AppShellContext + PanelIndexContext to adapt
 * border-radius based on panel position (first/last/only).
 */
declare function AppShellContent({ className, children, ...props }: AppShellContentProps): React.JSX.Element;
declare namespace AppShellContent {
    var displayName: string;
}
export { AppShellContent };
