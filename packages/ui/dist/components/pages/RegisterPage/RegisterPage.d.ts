import type * as React from 'react';
import { type CheckboxProps } from '@/components/atoms/forms/Checkbox';
import { type InputProps } from '@/components/atoms/forms/Input';
import { type AuthPageAction, type AuthPageAsideConfig, type AuthPageLayoutProps } from '@/components/templates/AuthPageLayout';
export interface RegisterPageProps extends Omit<AuthPageLayoutProps, 'title' | 'description' | 'children' | 'aside' | 'onSubmit'> {
    title?: React.ReactNode;
    description?: React.ReactNode;
    aside?: AuthPageAsideConfig | React.ReactNode;
    nameInputProps?: InputProps;
    emailInputProps?: InputProps;
    passwordInputProps?: InputProps;
    termsProps?: Omit<CheckboxProps, 'ref'>;
    termsLabel?: string;
    ssoActions?: AuthPageAction[];
    ssoDividerLabel?: React.ReactNode;
    loginAction?: AuthPageAction;
    submitLabel?: React.ReactNode;
    isSubmitting?: boolean;
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
declare function RegisterPage({ title, description, aside, nameInputProps, emailInputProps, passwordInputProps, termsProps, termsLabel, ssoActions, ssoDividerLabel, loginAction, submitLabel, isSubmitting, onSubmit, formClassName, ...layoutProps }: RegisterPageProps): React.ReactElement;
declare namespace RegisterPage {
    var displayName: string;
}
export { RegisterPage };
