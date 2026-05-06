import type { ChangeEvent } from 'react';
import type {
  Availability,
  Compensation,
  EmploymentEntry,
  Profile,
  ProfileRecord,
  ProfileType,
  WorkPreferences,
} from '../../types/profile';
import { PROFILE_OPTIONS } from '../../utils/constants';

type ProfileEditorProps = {
  profiles: ProfileRecord;
  onChange: (profiles: ProfileRecord) => void;
};

type FlatProfileKey =
  | 'fullName'
  | 'firstName'
  | 'lastName'
  | 'preferredName'
  | 'dateOfBirth'
  | 'gender'
  | 'maritalStatus'
  | 'nationality'
  | 'email'
  | 'alternateEmail'
  | 'phone'
  | 'alternatePhone'
  | 'location'
  | 'currentLocation'
  | 'city'
  | 'state'
  | 'country'
  | 'postalCode'
  | 'title'
  | 'headline'
  | 'summary'
  | 'skills'
  | 'linkedin'
  | 'github'
  | 'portfolio'
  | 'leetcode'
  | 'currentTitle'
  | 'currentCompany'
  | 'previousCompanies'
  | 'education'
  | 'totalExperience'
  | 'currentCtc'
  | 'expectedCtc'
  | 'noticePeriod'
  | 'earliestStartDate'
  | 'workAuthorization'
  | 'willingToRelocate'
  | 'remotePreference'
  | 'preferredJobType'
  | 'openToNightShift'
  | 'panNumber';

type NestedPath =
  | 'compensation.currentCtc'
  | 'compensation.expectedCtc'
  | 'compensation.currency'
  | 'compensation.negotiable'
  | 'availability.noticePeriod'
  | 'availability.earliestStartDate'
  | 'availability.servingNoticePeriod'
  | 'availability.lastWorkingDay'
  | 'workPreferences.willingToRelocate'
  | 'workPreferences.remotePreference'
  | 'workPreferences.preferredLocations';

type FieldConfig =
  | { kind: 'flat'; key: FlatProfileKey; label: string; multiline?: boolean }
  | { kind: 'nested'; path: NestedPath; label: string };

type SectionConfig = {
  title: string;
  fields: FieldConfig[];
};

const sections: SectionConfig[] = [
  {
    title: 'Personal Details',
    fields: [
      { kind: 'flat', key: 'fullName', label: 'Full Name' },
      { kind: 'flat', key: 'firstName', label: 'First Name' },
      { kind: 'flat', key: 'lastName', label: 'Last Name' },
      { kind: 'flat', key: 'preferredName', label: 'Preferred Name' },
      { kind: 'flat', key: 'dateOfBirth', label: 'Date of Birth' },
      { kind: 'flat', key: 'gender', label: 'Gender' },
      { kind: 'flat', key: 'maritalStatus', label: 'Marital Status' },
      { kind: 'flat', key: 'nationality', label: 'Nationality' },
    ],
  },
  {
    title: 'Contact Details',
    fields: [
      { kind: 'flat', key: 'email', label: 'Email' },
      { kind: 'flat', key: 'alternateEmail', label: 'Alternate Email' },
      { kind: 'flat', key: 'phone', label: 'Phone' },
      { kind: 'flat', key: 'alternatePhone', label: 'Alternate Phone' },
      { kind: 'flat', key: 'location', label: 'Location' },
      { kind: 'flat', key: 'currentLocation', label: 'Current Location' },
      { kind: 'flat', key: 'city', label: 'City' },
      { kind: 'flat', key: 'state', label: 'State' },
      { kind: 'flat', key: 'country', label: 'Country' },
      { kind: 'flat', key: 'postalCode', label: 'Postal Code' },
    ],
  },
  {
    title: 'Professional Summary',
    fields: [
      { kind: 'flat', key: 'title', label: 'Title' },
      { kind: 'flat', key: 'headline', label: 'Headline' },
      { kind: 'flat', key: 'summary', label: 'Summary', multiline: true },
      { kind: 'flat', key: 'skills', label: 'Skills', multiline: true },
    ],
  },
  {
    title: 'Links',
    fields: [
      { kind: 'flat', key: 'linkedin', label: 'LinkedIn' },
      { kind: 'flat', key: 'github', label: 'GitHub' },
      { kind: 'flat', key: 'portfolio', label: 'Portfolio' },
      { kind: 'flat', key: 'leetcode', label: 'LeetCode' },
    ],
  },
  {
    title: 'Employment',
    fields: [
      { kind: 'flat', key: 'currentTitle', label: 'Current Title' },
      { kind: 'flat', key: 'currentCompany', label: 'Current Company' },
      { kind: 'flat', key: 'previousCompanies', label: 'Previous Companies', multiline: true },
      { kind: 'flat', key: 'education', label: 'Education', multiline: true },
      { kind: 'flat', key: 'totalExperience', label: 'Total Experience' },
    ],
  },
  {
    title: 'Compensation',
    fields: [
      { kind: 'flat', key: 'currentCtc', label: 'Current CTC (Legacy)' },
      { kind: 'flat', key: 'expectedCtc', label: 'Expected CTC (Legacy)' },
      { kind: 'nested', path: 'compensation.currentCtc', label: 'Compensation Current CTC' },
      { kind: 'nested', path: 'compensation.expectedCtc', label: 'Compensation Expected CTC' },
      { kind: 'nested', path: 'compensation.currency', label: 'Compensation Currency' },
      { kind: 'nested', path: 'compensation.negotiable', label: 'Compensation Negotiable' },
    ],
  },
  {
    title: 'Availability',
    fields: [
      { kind: 'flat', key: 'noticePeriod', label: 'Notice Period (Legacy)' },
      { kind: 'flat', key: 'earliestStartDate', label: 'Earliest Start Date (Legacy)' },
      { kind: 'nested', path: 'availability.noticePeriod', label: 'Availability Notice Period' },
      { kind: 'nested', path: 'availability.earliestStartDate', label: 'Availability Earliest Start Date' },
      { kind: 'nested', path: 'availability.servingNoticePeriod', label: 'Serving Notice Period' },
      { kind: 'nested', path: 'availability.lastWorkingDay', label: 'Last Working Day' },
    ],
  },
  {
    title: 'Work Preferences',
    fields: [
      { kind: 'flat', key: 'workAuthorization', label: 'Work Authorization' },
      { kind: 'flat', key: 'willingToRelocate', label: 'Willing To Relocate (Legacy)' },
      { kind: 'flat', key: 'remotePreference', label: 'Remote Preference (Legacy)' },
      { kind: 'flat', key: 'preferredJobType', label: 'Preferred Job Type' },
      { kind: 'flat', key: 'openToNightShift', label: 'Open To Night Shift' },
      { kind: 'nested', path: 'workPreferences.willingToRelocate', label: 'Work Preferences Willing To Relocate' },
      { kind: 'nested', path: 'workPreferences.remotePreference', label: 'Work Preferences Remote Preference' },
      { kind: 'nested', path: 'workPreferences.preferredLocations', label: 'Preferred Locations' },
    ],
  },
  {
    title: 'Sensitive Details',
    fields: [{ kind: 'flat', key: 'panNumber', label: 'PAN Number' }],
  },
];

const employmentFieldLabels: Record<keyof EmploymentEntry, string> = {
  company: 'Company',
  title: 'Title',
  startDate: 'Start Date',
  endDate: 'End Date',
  isCurrent: 'Current Role',
  location: 'Location',
  description: 'Description',
};

const inputClass =
  'mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:bg-white';

function ProfileEditor({ profiles, onChange }: ProfileEditorProps) {
  const updateProfile = (profileId: ProfileType, updater: (profile: Profile) => Profile) => {
    onChange({
      ...profiles,
      [profileId]: updater(profiles[profileId]),
    });
  };

  const updateFlatField =
    (profileId: ProfileType, key: FlatProfileKey) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      updateProfile(profileId, (profile) => ({
        ...profile,
        [key]: event.target.value,
      }));
    };

  const updateNestedField =
    (profileId: ProfileType, path: NestedPath) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const [parent, child] = path.split('.') as [
        'compensation' | 'availability' | 'workPreferences',
        string,
      ];

      updateProfile(profileId, (profile) => ({
        ...profile,
        [parent]: {
          ...(profile[parent] as Compensation | Availability | WorkPreferences),
          [child]: event.target.value,
        },
      }));
    };

  const updateEmploymentField =
    (profileId: ProfileType, index: number, key: keyof EmploymentEntry) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const nextValue =
        key === 'isCurrent'
          ? (event.target as HTMLInputElement).checked
          : event.target.value;

      updateProfile(profileId, (profile) => ({
        ...profile,
        employmentHistory: profile.employmentHistory.map((entry, entryIndex) =>
          entryIndex === index ? { ...entry, [key]: nextValue } : entry,
        ),
      }));
    };

  const addEmployment = (profileId: ProfileType) => {
    updateProfile(profileId, (profile) => ({
      ...profile,
      employmentHistory: [
        ...profile.employmentHistory,
        {
          company: '',
          title: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          location: '',
          description: '',
        },
      ],
    }));
  };

  const removeEmployment = (profileId: ProfileType, index: number) => {
    updateProfile(profileId, (profile) => ({
      ...profile,
      employmentHistory: profile.employmentHistory.filter((_, entryIndex) => entryIndex !== index),
    }));
  };

  const renderField = (profileId: ProfileType, profile: Profile, field: FieldConfig) => {
    if (field.kind === 'flat') {
      const value = profile[field.key];
      const isMultiline = Boolean(field.multiline);

      return (
        <label key={field.label} className={isMultiline ? 'md:col-span-2' : ''}>
          <span className="text-sm font-medium text-slate-700">{field.label}</span>
          {isMultiline ? (
            <textarea
              rows={field.key === 'summary' ? 5 : 4}
              value={value}
              onChange={updateFlatField(profileId, field.key)}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={value}
              onChange={updateFlatField(profileId, field.key)}
              className={inputClass}
            />
          )}
        </label>
      );
    }

    const [parent, child] = field.path.split('.') as [
      'compensation' | 'availability' | 'workPreferences',
      keyof Compensation | keyof Availability | keyof WorkPreferences,
    ];
    let value = '';

    if (parent === 'compensation') {
      value = String(profile.compensation[child as keyof Compensation] ?? '');
    } else if (parent === 'availability') {
      value = String(profile.availability[child as keyof Availability] ?? '');
    } else {
      value = String(profile.workPreferences[child as keyof WorkPreferences] ?? '');
    }

    return (
      <label key={field.label}>
        <span className="text-sm font-medium text-slate-700">{field.label}</span>
        <input
          type="text"
          value={value}
          onChange={updateNestedField(profileId, field.path)}
          className={inputClass}
        />
      </label>
    );
  };

  return (
    <section className="rounded-3xl bg-white p-6 shadow-panel">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Profiles</h2>
        <p className="text-sm text-slate-500">
          All data is stored locally in your browser using `chrome.storage.local`.
        </p>
      </div>

      <div className="space-y-8">
        {PROFILE_OPTIONS.map((profileOption) => {
          const profile = profiles[profileOption.id];
          if (!profile) {
            return null;
          }

          return (
            <div key={profileOption.id} className="rounded-2xl border border-slate-200 p-5">
              <h3 className="text-lg font-semibold text-slate-900">{profileOption.label}</h3>

              <div className="mt-5 space-y-6">
                {sections.map((section) => (
                  <section key={section.title} className="rounded-2xl bg-slate-50 p-4">
                    <h4 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-700">
                      {section.title}
                    </h4>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      {section.fields.map((field) =>
                        renderField(profileOption.id, profile, field),
                      )}
                    </div>
                  </section>
                ))}

                <section className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-700">
                        Employment History
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        Add or edit each role used for repeated ATS employment sections.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addEmployment(profileOption.id)}
                      className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                      Add Employment
                    </button>
                  </div>

                  <div className="mt-4 space-y-4">
                    {profile.employmentHistory.map((employment, index) => (
                      <div
                        key={`${employment.company}-${index}`}
                        className="rounded-2xl border border-slate-200 bg-white p-4"
                      >
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <h5 className="text-sm font-semibold text-slate-800">
                            Employment #{index + 1}
                          </h5>
                          <button
                            type="button"
                            onClick={() => removeEmployment(profileOption.id, index)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Remove Employment
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          {(Object.keys(employmentFieldLabels) as Array<keyof EmploymentEntry>).map(
                            (key) => {
                              const isDescription = key === 'description';
                              const isCurrent = key === 'isCurrent';
                              const label = employmentFieldLabels[key];
                              const value =
                                key === 'isCurrent'
                                  ? undefined
                                  : String(employment[key] ?? '');

                              return (
                                <label
                                  key={key}
                                  className={isDescription ? 'md:col-span-2' : ''}
                                >
                                  <span className="text-sm font-medium text-slate-700">
                                    {label}
                                  </span>
                                  {isCurrent ? (
                                    <div className="mt-2 flex items-center gap-2">
                                      <input
                                        type="checkbox"
                                        checked={employment.isCurrent}
                                        onChange={updateEmploymentField(
                                          profileOption.id,
                                          index,
                                          key,
                                        )}
                                      />
                                      <span className="text-sm text-slate-600">
                                        Mark as current role
                                      </span>
                                    </div>
                                  ) : isDescription ? (
                                    <textarea
                                      rows={4}
                                      value={value}
                                      onChange={updateEmploymentField(
                                        profileOption.id,
                                        index,
                                        key,
                                      )}
                                      className={inputClass}
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      value={value}
                                      onChange={updateEmploymentField(
                                        profileOption.id,
                                        index,
                                        key,
                                      )}
                                      className={inputClass}
                                    />
                                  )}
                                </label>
                              );
                            },
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default ProfileEditor;
