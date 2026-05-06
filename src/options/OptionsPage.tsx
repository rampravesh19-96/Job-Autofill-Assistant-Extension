import { useEffect, useState } from 'react';
import ProfileEditor from './components/ProfileEditor';
import SavedAnswersEditor from './components/SavedAnswersEditor';
import { defaultProfiles } from '../data/defaultProfiles';
import { defaultSavedAnswers } from '../data/defaultSavedAnswers';
import type { ProfileRecord } from '../types/profile';
import {
  getProfiles,
  getSavedAnswers,
  resetDefaults,
  saveProfiles,
  saveSavedAnswers,
} from '../utils/storage';

function OptionsPage() {
  const [profiles, setProfiles] = useState<ProfileRecord>(defaultProfiles);
  const [savedAnswers, setSavedAnswers] = useState<Record<string, string>>(defaultSavedAnswers);
  const [status, setStatus] = useState('Loading saved data...');

  useEffect(() => {
    void (async () => {
      const [storedProfiles, storedAnswers] = await Promise.all([getProfiles(), getSavedAnswers()]);
      setProfiles(storedProfiles);
      setSavedAnswers(storedAnswers);
      setStatus('Edit your stored profiles and reusable answers.');
    })();
  }, []);

  const handleSave = async () => {
    await Promise.all([saveProfiles(profiles), saveSavedAnswers(savedAnswers)]);
    setStatus('Changes saved locally in chrome.storage.local.');
  };

  const handleReset = async () => {
    const resetData = await resetDefaults();
    setProfiles(resetData.profiles);
    setSavedAnswers(resetData.savedAnswers);
    setStatus('Defaults restored.');
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl bg-white p-6 shadow-panel">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Settings</p>
          <h1 className="mt-2 text-3xl font-semibold">Job Autofill Assistant</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Update your local application data, reusable answers, and review everything before
            filling any form.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Reset to Default Data
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-500">{status}</p>
        </header>

        <ProfileEditor profiles={profiles} onChange={setProfiles} />
        <SavedAnswersEditor savedAnswers={savedAnswers} onChange={setSavedAnswers} />
      </div>
    </main>
  );
}

export default OptionsPage;
