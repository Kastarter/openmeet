export declare const recordingInputOptions: string[];
export declare function audioCommand(workDir: string, env?: NodeJS.ProcessEnv): {
  args: string[];
  command: string;
};
export declare function extractRecordingAudio(input: {
  workRoot: string;
  writeInput: (destination: string) => Promise<unknown>;
}): Promise<{
  inputPath: string;
  inputSizeBytes: number;
  wavPath: string;
  wavSizeBytes: number;
  workDir: string;
}>;
