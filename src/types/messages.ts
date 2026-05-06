import type { DetectedFieldMatch } from './detectedField';
import type { Profile } from './profile';

export type ScanFormRequest = {
  type: 'SCAN_FORM';
  profile: Profile;
  savedAnswers: Record<string, string>;
};

export type FillFormRequest = {
  type: 'FILL_FORM';
  profile: Profile;
  savedAnswers: Record<string, string>;
};

export type ScanFormResponse = {
  type: 'SCAN_FORM_RESULT';
  fields: DetectedFieldMatch[];
};

export type FillFormResponse = {
  type: 'FILL_FORM_RESULT';
  fields: DetectedFieldMatch[];
  filledCount: number;
  skippedCount: number;
};

export type ErrorResponse = {
  type: 'ERROR';
  message: string;
};

export type RuntimeMessage = ScanFormRequest | FillFormRequest;
export type RuntimeResponse = ScanFormResponse | FillFormResponse | ErrorResponse;
