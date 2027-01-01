interface RecordingFile {
  absolutePath: string;
  relativePath: string;
}

interface Meeting {
  id: string;
  slug: string;
}

interface Metadata {
  meetingSlug: string;
  sessionId: string;
}

interface Association<File extends RecordingFile, Room extends Meeting> {
  file: File;
  meeting: Room;
  sessionId: string;
}

export function parseJibriMetadata(value: unknown, path?: string): Metadata;
export function associateRecordingFile<File extends RecordingFile, Room extends Meeting>(
  file: File, metadata: Metadata, meetings: Room[],
): Association<File, Room>;
export function rejectCrossMeetingSessions<T extends Association<RecordingFile, Meeting>>(rows: T[]): {
  accepted: T[];
  rejected: { association: T; reason: string }[];
};
export function associateRecordingFiles<File extends RecordingFile, Room extends Meeting>(
  files: File[], meetings: Room[],
): Promise<{
  associations: Association<File, Room>[];
  rejected: { file: string; reason: string }[];
}>;
