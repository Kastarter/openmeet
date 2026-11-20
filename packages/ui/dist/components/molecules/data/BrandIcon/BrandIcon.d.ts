/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import * as React from 'react';
declare const ICONS: {
    readonly mark: {
        readonly viewBox: "4 5 56 56";
        readonly aspectRatio: 1;
        readonly paths: readonly [{
            readonly d: "M51.73 24.82A21 21 0 0 1 26.57 52.28L12 56L11.72 37.43A21 21 0 0 1 39.18 12.27";
            readonly fill: "none";
            readonly stroke: "currentColor";
            readonly strokeLinecap: "round";
            readonly strokeLinejoin: "round";
            readonly strokeWidth: 8;
        }, {
            readonly d: "M37.5 32A5.5 5.5 0 1 1 26.5 32A5.5 5.5 0 1 1 37.5 32Z";
            readonly fill: "currentColor";
        }];
    };
    readonly 'saudi-riyal': {
        readonly viewBox: "0 0 24 24";
        readonly aspectRatio: 1;
        readonly paths: readonly [{
            readonly d: "M20 10L4 13.5M2.97803 19.351L8.52703 17.988C8.95999 17.8699 9.34067 17.6097 9.60784 17.2491C9.87501 16.8885 10.0131 16.4486 10 16V2M14.5 4V15.22C14.5 15.3719 14.5347 15.5218 14.6013 15.6583C14.6679 15.7948 14.7648 15.9143 14.8845 16.0078C15.0042 16.1013 15.1436 16.1663 15.2922 16.1979C15.4408 16.2295 15.5946 16.2268 15.742 16.19L20 15.2M20 19.5L14.5 20.7";
            readonly stroke: "currentColor";
            readonly strokeWidth: 1.5;
            readonly strokeLinecap: "round";
            readonly strokeLinejoin: "round";
            readonly fill: "none";
        }];
    };
};
type IconName = keyof typeof ICONS;
declare const SIZE_MAP: {
    readonly sm: 16;
    readonly md: 24;
    readonly lg: 32;
    readonly xl: 48;
    readonly '2xl': 96;
};
type Size = keyof typeof SIZE_MAP | 'fluid';
export interface BrandIconProps extends React.SVGAttributes<SVGSVGElement> {
    /** Icon variant to display */
    icon: IconName;
    /** Size of the icon (height in pixels, width scales proportionally). "fluid" uses 1em height to scale with parent font-size. */
    size?: Size;
}
declare const BrandIcon: React.ForwardRefExoticComponent<BrandIconProps & React.RefAttributes<SVGSVGElement>>;
export type { IconName, Size };
export { BrandIcon, ICONS, SIZE_MAP };
