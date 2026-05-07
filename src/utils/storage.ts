import { defaultProfiles } from '../data/defaultProfiles';
import { defaultSavedAnswers } from '../data/defaultSavedAnswers';
import type { AutofillValues, EmploymentEntry, Profile, ProfileRecord, ProfileType } from '../types/profile';

const STORAGE_KEYS = {
  profiles: 'profiles',
  savedAnswers: 'savedAnswers',
  selectedProfileId: 'selectedProfileId',
} as const;

function getFromStorage<T>(key: string): Promise<T | undefined> {
  return new Promise((resolve) => {
    chrome.storage.local.get([key], (result) => {
      resolve(result[key] as T | undefined);
    });
  });
}

function setInStorage<T>(key: string, value: T): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, () => resolve());
  });
}

function preferStoredString(storedValue: string | undefined, fallbackValue: string | undefined): string {
  const trimmedStored = storedValue?.trim();
  if (trimmedStored) {
    return storedValue as string;
  }
  return fallbackValue ?? '';
}

function sanitizePhoneNational(value: string | undefined, fallbackValue: string): string {
  const cleaned = (value ?? '').replace(/[^\d]/g, '');
  if (!cleaned) {
    return fallbackValue;
  }
  return cleaned.endsWith('7320863504') ? '7320863504' : value ?? fallbackValue;
}

function sanitizeCtcValue(value: string | undefined, fallbackValue: string, replacements: string[]): string {
  const normalized = value?.trim().toLowerCase() ?? '';
  if (!normalized) {
    return fallbackValue;
  }
  if (replacements.includes(normalized)) {
    return fallbackValue;
  }
  return /\d/.test(normalized) ? normalized.replace(/[^\d]/g, '') || fallbackValue : fallbackValue;
}

function mergeEmploymentEntry(
  entry: Partial<EmploymentEntry> | undefined,
  fallback: EmploymentEntry,
): EmploymentEntry {
  return {
    company: entry?.company ?? fallback.company,
    title: entry?.title ?? fallback.title,
    startDate: entry?.startDate ?? fallback.startDate,
    endDate: entry?.endDate ?? fallback.endDate,
    isCurrent: entry?.isCurrent ?? fallback.isCurrent,
    location: entry?.location ?? fallback.location,
    description: entry?.description ?? fallback.description,
  };
}

function mergeProfile(profile: Partial<Profile> | undefined, fallback: Profile): Profile {
  const employmentHistory = fallback.employmentHistory.map((entry, index) =>
    mergeEmploymentEntry(profile?.employmentHistory?.[index], entry),
  );

  const extraEmployment = profile?.employmentHistory?.slice(fallback.employmentHistory.length) ?? [];

  const mergedAutofillValues: AutofillValues = {
    ...fallback.autofillValues,
    ...(profile?.autofillValues as Partial<AutofillValues> | undefined),
  };

  mergedAutofillValues.linkedin = preferStoredString(
    profile?.autofillValues?.linkedin,
    fallback.autofillValues.linkedin,
  );
  mergedAutofillValues.portfolio = preferStoredString(
    profile?.autofillValues?.portfolio,
    fallback.autofillValues.portfolio,
  );
  mergedAutofillValues.website = preferStoredString(
    profile?.autofillValues?.website,
    fallback.autofillValues.website,
  );
  mergedAutofillValues.addressLine1 = preferStoredString(
    profile?.autofillValues?.addressLine1,
    fallback.autofillValues.addressLine1,
  );
  mergedAutofillValues.streetAddress = preferStoredString(
    profile?.autofillValues?.streetAddress,
    fallback.autofillValues.streetAddress,
  );
  mergedAutofillValues.postalCode = preferStoredString(
    profile?.autofillValues?.postalCode,
    fallback.autofillValues.postalCode,
  );
  mergedAutofillValues.pinCode = preferStoredString(
    profile?.autofillValues?.pinCode,
    fallback.autofillValues.pinCode,
  );
  mergedAutofillValues.phoneNational = sanitizePhoneNational(
    profile?.autofillValues?.phoneNational,
    fallback.autofillValues.phoneNational,
  );
  mergedAutofillValues.phoneWithoutCountryCode = sanitizePhoneNational(
    profile?.autofillValues?.phoneWithoutCountryCode,
    fallback.autofillValues.phoneWithoutCountryCode,
  );
  mergedAutofillValues.currentCtcLpa = sanitizeCtcValue(
    profile?.autofillValues?.currentCtcLpa,
    fallback.autofillValues.currentCtcLpa,
    ['10 lpa'],
  );
  mergedAutofillValues.expectedCtcLpa = sanitizeCtcValue(
    profile?.autofillValues?.expectedCtcLpa,
    fallback.autofillValues.expectedCtcLpa,
    ['13 lpa'],
  );
  mergedAutofillValues.currentCtcText = sanitizeCtcValue(
    profile?.autofillValues?.currentCtcText,
    fallback.autofillValues.currentCtcText,
    ['10 lpa', 'prefer not to disclose'],
  );
  mergedAutofillValues.expectedCtcText = sanitizeCtcValue(
    profile?.autofillValues?.expectedCtcText,
    fallback.autofillValues.expectedCtcText,
    ['13 lpa', 'negotiable'],
  );
  mergedAutofillValues.strongFitAnswer = preferStoredString(
    profile?.autofillValues?.strongFitAnswer,
    fallback.autofillValues.strongFitAnswer,
  );
  mergedAutofillValues.anythingElseAnswer = preferStoredString(
    profile?.autofillValues?.anythingElseAnswer,
    fallback.autofillValues.anythingElseAnswer,
  );

  return {
    ...fallback,
    ...profile,
    linkedin: preferStoredString(profile?.linkedin, fallback.linkedin),
    portfolio: preferStoredString(profile?.portfolio, fallback.portfolio),
    website: preferStoredString(profile?.website, fallback.website),
    addressLine1: preferStoredString(profile?.addressLine1, fallback.addressLine1),
    streetAddress: preferStoredString(profile?.streetAddress, fallback.streetAddress),
    postalCode: preferStoredString(profile?.postalCode, fallback.postalCode),
    pinCode: preferStoredString(profile?.pinCode, fallback.pinCode),
    employmentHistory: [...employmentHistory, ...extraEmployment.map((entry) => mergeEmploymentEntry(entry, fallback.employmentHistory[0]))],
    compensation: {
      ...fallback.compensation,
      ...profile?.compensation,
    },
    availability: {
      ...fallback.availability,
      ...profile?.availability,
    },
    links: {
      ...fallback.links,
      ...profile?.links,
      linkedin: preferStoredString(profile?.links?.linkedin, fallback.links.linkedin),
      portfolio: preferStoredString(profile?.links?.portfolio, fallback.links.portfolio),
      website: preferStoredString(profile?.links?.website, fallback.links.website),
    },
    workPreferences: {
      ...fallback.workPreferences,
      ...profile?.workPreferences,
    },
    autofillValues: mergedAutofillValues,
  };
}

function mergeProfileRecord(storedProfiles: Partial<ProfileRecord> | undefined): ProfileRecord {
  return {
    frontend: mergeProfile(storedProfiles?.frontend, defaultProfiles.frontend),
    react: mergeProfile(storedProfiles?.react, defaultProfiles.react),
    reactNative: mergeProfile(storedProfiles?.reactNative, defaultProfiles.reactNative),
  };
}

export async function getProfiles(): Promise<ProfileRecord> {
  const storedProfiles = await getFromStorage<Partial<ProfileRecord>>(STORAGE_KEYS.profiles);
  return mergeProfileRecord(storedProfiles);
}

export async function saveProfiles(profiles: ProfileRecord): Promise<void> {
  await setInStorage(STORAGE_KEYS.profiles, profiles);
}

export async function getSavedAnswers(): Promise<Record<string, string>> {
  return (await getFromStorage<Record<string, string>>(STORAGE_KEYS.savedAnswers)) ?? defaultSavedAnswers;
}

export async function saveSavedAnswers(savedAnswers: Record<string, string>): Promise<void> {
  await setInStorage(STORAGE_KEYS.savedAnswers, savedAnswers);
}

export async function getSelectedProfileId(): Promise<ProfileType> {
  return (await getFromStorage<ProfileType>(STORAGE_KEYS.selectedProfileId)) ?? 'frontend';
}

export async function saveSelectedProfileId(profileId: ProfileType): Promise<void> {
  await setInStorage(STORAGE_KEYS.selectedProfileId, profileId);
}

export async function resetDefaults(): Promise<{
  profiles: ProfileRecord;
  savedAnswers: Record<string, string>;
}> {
  await Promise.all([
    saveProfiles(defaultProfiles),
    saveSavedAnswers(defaultSavedAnswers),
    saveSelectedProfileId('frontend'),
  ]);

  return {
    profiles: defaultProfiles,
    savedAnswers: defaultSavedAnswers,
  };
}

export async function initializeDefaultsIfMissing(): Promise<void> {
  const [profiles, savedAnswers, selectedProfileId] = await Promise.all([
    getFromStorage<Partial<ProfileRecord>>(STORAGE_KEYS.profiles),
    getFromStorage<Record<string, string>>(STORAGE_KEYS.savedAnswers),
    getFromStorage<ProfileType>(STORAGE_KEYS.selectedProfileId),
  ]);

  const writes: Promise<void>[] = [];

  if (!profiles) {
    writes.push(saveProfiles(defaultProfiles));
  } else {
    const mergedProfiles = mergeProfileRecord(profiles);
    if (JSON.stringify(mergedProfiles) !== JSON.stringify(profiles)) {
      writes.push(saveProfiles(mergedProfiles));
    }
  }

  if (!savedAnswers) {
    writes.push(saveSavedAnswers(defaultSavedAnswers));
  }
  if (!selectedProfileId) {
    writes.push(saveSelectedProfileId('frontend'));
  }

  await Promise.all(writes);
}
