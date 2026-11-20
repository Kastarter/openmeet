import * as React from 'react';
import { type AIInteractionEvent } from '@/components/organisms/ai/_shared/interaction-context';
export type AIComponentVariant = 'single-select' | 'multi-select' | 'visual-options' | 'slider' | 'free-text' | 'file-upload' | 'yes-no' | 'chips' | 'sequence' | 'loading' | 'completed' | 'custom';
export interface AIComponentOption {
    /** Stable option id used for React keys and selection state */
    id: string;
    /** Value returned to callbacks. Defaults to id. */
    value?: string;
    /** Primary option label */
    label: string;
    /** Supporting option text */
    description?: string;
    /** Small metadata label shown at the row end */
    meta?: string;
    /** Optional badge shown inside option cards */
    badge?: string;
    /** Disables this option */
    disabled?: boolean;
    /** Image used by visual-option cards */
    imageSrc?: string;
    /** Accessible image alt text. Defaults to label. */
    imageAlt?: string;
}
export interface AIComponentFile {
    id: string;
    name: string;
    size?: number;
    type?: string;
    progress?: number;
    status?: 'attached' | 'uploading' | 'complete' | 'error';
    error?: string;
}
export interface AIComponentSummaryItem {
    id: string;
    label: string;
    value: React.ReactNode;
    badge?: string;
}
export interface AIComponentProgressItem {
    id: string;
    label?: string;
    value: number;
}
export interface AIComponentStep {
    current: number;
    total: number;
    label?: string;
}
export interface AIComponentActions {
    primaryLabel?: string;
    primaryAction?: 'submit' | 'next' | 'start';
    secondaryLabel?: string;
    secondaryAction?: 'skip' | 'back' | 'edit';
    showFooter?: boolean;
}
export interface AIComponentOtherValue {
    kind: 'other';
    value: string;
    label?: string;
}
export type AIComponentValue = string | string[] | number | boolean | AIComponentOtherValue | AIComponentFile[] | Record<string, unknown> | null;
interface AIComponentSchemaBase {
    /** Unique identifier for the component instance */
    id: string;
    /** Figma variant rendered by the card */
    type: AIComponentVariant;
    /** Header title */
    title: string;
    /** Header description */
    description?: string;
    /** Whether the component must have a value before submit */
    required?: boolean;
    /** Show close button in the card header */
    showClose?: boolean;
    /** Header step state, e.g. 2 of 3 */
    step?: AIComponentStep;
    /** Segment/progress indicators displayed above the body */
    progress?: AIComponentProgressItem[];
    /** Footer and primary/secondary action configuration */
    actions?: AIComponentActions;
}
export interface AIComponentChoiceSchema extends AIComponentSchemaBase {
    type: 'single-select' | 'multi-select' | 'visual-options' | 'chips';
    options: AIComponentOption[];
    allowOther?: boolean;
    otherLabel?: string;
    otherPlaceholder?: string;
    otherHelpText?: string;
    minSelections?: number;
    maxSelections?: number;
    selectionLabel?: string;
}
export interface AIComponentSliderSchema extends AIComponentSchemaBase {
    type: 'slider';
    min?: number;
    max?: number;
    increment?: number;
    minLabel?: string;
    maxLabel?: string;
    valueFormat?: (value: number) => string;
}
export interface AIComponentFreeTextSchema extends AIComponentSchemaBase {
    type: 'free-text';
    placeholder?: string;
    rows?: number;
    minLength?: number;
    maxLength?: number;
}
export interface AIComponentFileUploadSchema extends AIComponentSchemaBase {
    type: 'file-upload';
    accept?: string;
    multiple?: boolean;
    maxFiles?: number;
    uploadLabel?: string;
    uploadDescription?: string;
}
export interface AIComponentYesNoSchema extends AIComponentSchemaBase {
    type: 'yes-no';
    yesLabel?: string;
    noLabel?: string;
}
export interface AIComponentSequenceSchema extends AIComponentSchemaBase {
    type: 'sequence';
    items: AIComponentOption[];
    helperText?: string;
}
export interface AIComponentLoadingSchema extends AIComponentSchemaBase {
    type: 'loading';
    statusLabel?: string;
    skeletonLines?: number;
}
export interface AIComponentCompletedSchema extends AIComponentSchemaBase {
    type: 'completed';
    summary: AIComponentSummaryItem[];
}
export interface AIComponentCustomSchema extends AIComponentSchemaBase {
    type: 'custom';
}
export type AIComponentSchema = AIComponentChoiceSchema | AIComponentSliderSchema | AIComponentFreeTextSchema | AIComponentFileUploadSchema | AIComponentYesNoSchema | AIComponentSequenceSchema | AIComponentLoadingSchema | AIComponentCompletedSchema | AIComponentCustomSchema;
export interface AIComponentActionMeta {
    schema: AIComponentSchema;
    action: string;
}
export interface AIComponentChangeMeta extends AIComponentActionMeta {
    option?: AIComponentOption;
}
export interface AIComponentCustomRendererProps {
    schema: AIComponentCustomSchema;
    value: AIComponentValue;
    setValue: (value: AIComponentValue) => void;
    emit: (action: string, value?: unknown) => void;
    disabled?: boolean;
}
export interface AIComponentProps {
    /** Schema describing the rendered AI clarification/control card */
    schema: AIComponentSchema;
    /** Controlled value */
    value?: AIComponentValue;
    /** Initial uncontrolled value */
    defaultValue?: AIComponentValue;
    /** Called whenever the card value changes */
    onValueChange?: (value: AIComponentValue, meta: AIComponentChangeMeta) => void;
    /** Called by the primary action when it submits/starts */
    onSubmit?: (value: AIComponentValue, meta: AIComponentActionMeta) => void;
    /** Called by next navigation actions */
    onNext?: (value: AIComponentValue, meta: AIComponentActionMeta) => void;
    /** Called by back navigation actions */
    onBack?: (value: AIComponentValue, meta: AIComponentActionMeta) => void;
    /** Called by skip actions */
    onSkip?: (meta: AIComponentActionMeta) => void;
    /** Called by edit actions in completed cards */
    onEdit?: (meta: AIComponentActionMeta) => void;
    /** Called by header close button */
    onClose?: (meta: AIComponentActionMeta) => void;
    /** Called when a native file input returns files */
    onFilesSelected?: (files: File[], meta: AIComponentActionMeta) => void;
    /** Called when a file card cancel/remove button is pressed */
    onFileCancel?: (file: AIComponentFile, meta: AIComponentActionMeta) => void;
    /** Direct interaction event callback, in addition to AIInteractionProvider */
    onInteraction?: (event: AIInteractionEvent) => void;
    /** React-only custom renderer for custom embedded components */
    renderCustom?: (props: AIComponentCustomRendererProps) => React.ReactNode;
    /** React-only fallback content for custom cards */
    children?: React.ReactNode;
    disabled?: boolean;
    className?: string;
}
export declare function AIComponent({ schema, value, defaultValue, onValueChange, onSubmit, onNext, onBack, onSkip, onEdit, onClose, onFilesSelected, onFileCancel, onInteraction, renderCustom, children, disabled, className, }: AIComponentProps): React.ReactElement;
export declare namespace AIComponent {
    var displayName: string;
}
export default AIComponent;
