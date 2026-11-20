import * as React from 'react';
export interface UseDropZoneOptions {
    onFilesSelected?: (files: FileList) => void;
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    containerRef?: React.RefObject<HTMLElement | null>;
}
export interface UseDropZoneReturn {
    isDragging: boolean;
    dropZoneProps: {
        onDragEnter: (e: React.DragEvent<HTMLElement>) => void;
        onDragOver: (e: React.DragEvent<HTMLElement>) => void;
        onDragLeave: (e: React.DragEvent<HTMLElement>) => void;
        onDrop: (e: React.DragEvent<HTMLElement>) => void;
    };
    openFilePicker: () => void;
}
/** Check whether a file matches a single accept token (exact MIME, wildcard MIME, or extension). */
export declare function matchesAcceptToken(file: Pick<File, 'name' | 'type'>, token: string): boolean;
/** Build a FileList from an array of Files using DataTransfer. */
export declare function toFileList(files: File[]): FileList;
export declare function useDropZone({ onFilesSelected, accept, multiple, disabled, containerRef, }: UseDropZoneOptions): UseDropZoneReturn;
