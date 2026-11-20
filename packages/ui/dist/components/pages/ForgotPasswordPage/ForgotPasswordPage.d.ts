import type * as React from 'react';
import { type InputProps } from '@/components/atoms/forms/Input';
import { type AuthPageAction, type AuthPageAsideConfig, type AuthPageLayoutProps } from '@/components/templates/AuthPageLayout';
export interface ForgotPasswordPageProps extends Omit<AuthPageLayoutProps, 'title' | 'description' | 'children' | 'aside' | 'onSubmit'> {
    title?: React.ReactNode;
    description?: React.ReactNode;
    aside?: AuthPageAsideConfig | React.ReactNode;
    emailInputProps?: InputProps;
    loginAction?: AuthPageAction;
    submitLabel?: React.ReactNode;
    isSubmitting?: boolean;
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
declare function ForgotPasswordPage({ title, description, aside, emailInputProps, loginAction, submitLabel, isSubmitting, onSubmit, ...layoutProps }: ForgotPasswordPageProps): React.ReactElement;
declare namespace ForgotPasswordPage {
    var displayName: string;
}
export { ForgotPasswordPage };
