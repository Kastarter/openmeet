import type * as React from 'react';
import { type AuthPageAction, type AuthPageAsideConfig, type AuthPageLayoutProps } from '@/components/templates/AuthPageLayout';
export interface VerifyEmailPageProps extends Omit<AuthPageLayoutProps, 'title' | 'description' | 'children' | 'aside' | 'onSubmit'> {
    title?: React.ReactNode;
    description?: React.ReactNode;
    email?: React.ReactNode;
    aside?: AuthPageAsideConfig | React.ReactNode;
    skipAction?: AuthPageAction;
    resendAction?: AuthPageAction;
    submitLabel?: React.ReactNode;
    isSubmitting?: boolean;
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
declare function VerifyEmailPage({ title, email, description, aside, skipAction, resendAction, submitLabel, isSubmitting, onSubmit, formClassName, ...layoutProps }: VerifyEmailPageProps): React.ReactElement;
declare namespace VerifyEmailPage {
    var displayName: string;
}
export { VerifyEmailPage, VerifyEmailPage as VerifyEmail };
