import * as React from 'react';
import { type TagProps } from './Tag';
export interface TagGroupProps extends React.ComponentPropsWithoutRef<'div'> {
    children: React.ReactNode;
    max?: number;
    overflowLabel?: (count: number) => string;
    overflowSize?: TagProps['size'];
}
export declare const TagGroup: React.ForwardRefExoticComponent<TagGroupProps & React.RefAttributes<HTMLDivElement>>;
