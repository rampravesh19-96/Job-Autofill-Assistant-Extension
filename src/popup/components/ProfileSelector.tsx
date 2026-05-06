import type { ProfileType } from '../../types/profile';

type ProfileOption = {
  id: ProfileType;
  label: string;
};

type ProfileSelectorProps = {
  options: ProfileOption[];
  selectedProfileId: ProfileType;
  onChange: (profileId: ProfileType) => void;
};

function ProfileSelector({ options, selectedProfileId, onChange }: ProfileSelectorProps) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-panel">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Profile</h2>
          <p className="text-xs text-slate-500">Choose the profile that best matches this role.</p>
        </div>
      </div>
      <select
        className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
        value={selectedProfileId}
        onChange={(event) => onChange(event.target.value as ProfileType)}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </section>
  );
}

export default ProfileSelector;
