import type * as React from 'react';
import { type CheckboxProps } from '@/components/atoms/forms/Checkbox';
import { type InputProps } from '@/components/atoms/forms/Input';
import { type AuthPageAction, type AuthPageAsideConfig, type AuthPageLayoutProps } from '@/components/templates/AuthPageLayout';
export interface LoginPageProps extends Omit<AuthPageLayoutProps, 'title' | 'description' | 'children' | 'aside' | 'onSubmit'> {
    title?: React.ReactNode;
    description?: React.ReactNode;
    aside?: AuthPageAsideConfig | React.ReactNode;
    emailInputProps?: InputProps;
    passwordInputProps?: InputProps;
    rememberMeProps?: Omit<CheckboxProps, 'ref'>;
    rememberMeLabel?: string;
    ssoActions?: AuthPageAction[];
    ssoDividerLabel?: React.ReactNode;
    forgotPasswordAction?: AuthPageAction;
    registerAction?: AuthPageAction;
    submitLabel?: React.ReactNode;
    isSubmitting?: boolean;
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
declare function LoginPage({ title, description, aside, emailInputProps, passwordInputProps, rememberMeProps, rememberMeLabel, ssoActions, ssoDividerLabel, forgotPasswordAction, registerAction, submitLabel, isSubmitting, onSubmit, formClassName, ...layoutProps }: LoginPageProps): React.ReactElement;
declare namespace LoginPage {
    var displayName: string;
}
export { LoginPage };
