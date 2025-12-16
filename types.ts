export type QualityMode = 'fast' | 'high';

export interface RestorationState {
  originalImage: string | null;
  restoredImage: string | null;
  isProcessing: boolean;
  error: string | null;
  statusMessage: string;
  qualityMode: QualityMode;
  removeWatermark: boolean;
}

export interface ImageDimensions {
  width: number;
  height: number;
}