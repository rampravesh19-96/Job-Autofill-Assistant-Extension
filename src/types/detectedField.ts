export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'unknown';

export type FieldMatch = {
  profileKey: string | null;
  confidence: ConfidenceLevel;
  value: string;
  valuePreview: string;
  shouldFill: boolean;
  needsReview: boolean;
  reason: string;
  category?: 'employment' | 'compensation' | 'availability' | 'links' | 'preferences' | 'general';
  employmentIndex?: number;
  sensitive?: boolean;
};

export type DetectedField = {
  id: string;
  path: string;
  tagName: string;
  inputType: string;
  rawInputType: string;
  labelText: string;
  placeholder: string;
  name: string;
  elementId: string;
  ariaLabel: string;
  dataFieldId: string;
  dataFieldType: string;
  wrapperLabelText: string;
  nearbyText: string;
  currentValue: string;
  options: string[];
  optionValues: string[];
  isContentEditable: boolean;
  isMultiple: boolean;
};

export type DetectedFieldMatch = DetectedField & {
  match: FieldMatch;
};
