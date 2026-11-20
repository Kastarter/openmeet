import type * as React from 'react';
import type { InputProps } from '@/components/atoms/forms/Input';
import { type AuthPageAction, type AuthPageAsideConfig, type AuthPageLayoutProps } from '@/components/templates/AuthPageLayout';
export interface ResetPasswordPageProps extends Omit<AuthPageLayoutProps, 'title' | 'description' | 'children' | 'aside' | 'onSubmit'> {
    title?: React.ReactNode;
    description?: React.ReactNode;
    aside?: AuthPageAsideConfig | React.ReactNode;
    passwordInputProps?: InputProps;
    confirmPasswordInputProps?: InputProps;
    loginAction?: AuthPageAction;
    submitLabel?: React.ReactNode;
    isSubmitting?: boolean;
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
declare function ResetPasswordPage({ title, description, aside, passwordInputProps, confirmPasswordInputProps, loginAction, submitLabel, isSubmitting, onSubmit, ...layoutProps }: ResetPasswordPageProps): React.ReactElement;
declare namespace ResetPasswordPage {
    var displayName: string;
}
export { ResetPasswordPage };
