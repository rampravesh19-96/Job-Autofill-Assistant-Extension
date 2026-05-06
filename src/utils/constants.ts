import type { ProfileType } from '../types/profile';

export const PROFILE_OPTIONS: Array<{ id: ProfileType; label: string }> = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'react', label: 'React' },
  { id: 'reactNative', label: 'React Native' },
];

export const APP_WARNING =
  'Please review all fields before submitting. This extension never clicks final submit/apply buttons.';
