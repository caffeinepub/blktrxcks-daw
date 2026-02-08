export interface AudioTake {
  id: string;
  name: string;
  duration: number;
  createdAt: number;
  blobUrl: string;
  blob: Blob;
}

export interface AudioRecorderState {
  isRecording: boolean;
  error: string | null;
  currentTake: AudioTake | null;
}
