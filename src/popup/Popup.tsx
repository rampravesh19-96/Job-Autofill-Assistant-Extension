import { useEffect, useMemo, useState } from 'react';
import ActionButtons from './components/ActionButtons';
import DetectedFields from './components/DetectedFields';
import ProfileSelector from './components/ProfileSelector';
import StatusMessage from './components/StatusMessage';
import { defaultProfiles } from '../data/defaultProfiles';
import type { DetectedFieldMatch } from '../types/detectedField';
import type {
  FillFormRequest,
  FillFormResponse,
  ScanFormRequest,
  ScanFormResponse,
} from '../types/messages';
import type { ProfileRecord, ProfileType } from '../types/profile';
import { getProfiles, getSavedAnswers, getSelectedProfileId, saveSelectedProfileId } from '../utils/storage';
import { APP_WARNING, PROFILE_OPTIONS } from '../utils/constants';

function Popup() {
  const [profiles, setProfiles] = useState<ProfileRecord>(defaultProfiles);
  const [savedAnswers, setSavedAnswers] = useState<Record<string, string>>({});
  const [selectedProfileId, setSelectedProfileId] = useState<ProfileType>('frontend');
  const [detectedFields, setDetectedFields] = useState<DetectedFieldMatch[]>([]);
  const [status, setStatus] = useState('Ready to scan the current application form.');
  const [isScanning, setIsScanning] = useState(false);
  const [isFilling, setIsFilling] = useState(false);

  useEffect(() => {
    void (async () => {
      const [storedProfiles, storedAnswers, storedSelectedProfile] = await Promise.all([
        getProfiles(),
        getSavedAnswers(),
        getSelectedProfileId(),
      ]);

      setProfiles(storedProfiles);
      setSavedAnswers(storedAnswers);
      setSelectedProfileId(storedSelectedProfile);
    })();
  }, []);

  const selectedProfile = useMemo(() => profiles[selectedProfileId], [profiles, selectedProfileId]);
  const reviewStats = useMemo(() => {
    const fillableCount = detectedFields.filter(
      (field) =>
        (field.match.confidence === 'high' || field.match.confidence === 'medium') &&
        Boolean(field.match.value) &&
        !field.match.needsReview,
    ).length;

    return {
      fillableCount,
      needsReviewCount: detectedFields.filter((field) => field.match.needsReview).length,
      skippedCount: detectedFields.filter((field) => !field.match.value).length,
      employmentFieldsCount: detectedFields.filter((field) => field.match.category === 'employment')
        .length,
      compensationFieldsCount: detectedFields.filter(
        (field) => field.match.category === 'compensation',
      ).length,
    };
  }, [detectedFields]);

  const sendMessageToActiveTab = async <TRequest, TResponse>(message: TRequest): Promise<TResponse> => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      throw new Error('No active tab is available.');
    }
    return chrome.tabs.sendMessage(tab.id, message) as Promise<TResponse>;
  };

  const handleProfileChange = async (profileId: ProfileType) => {
    setSelectedProfileId(profileId);
    await saveSelectedProfileId(profileId);
  };

  const handleScan = async () => {
    setIsScanning(true);
    setStatus('Scanning visible form fields on this page...');

    try {
      const response = await sendMessageToActiveTab<ScanFormRequest, ScanFormResponse>({
        type: 'SCAN_FORM',
        profile: selectedProfile,
        savedAnswers,
      });

      setDetectedFields(response.fields);
      setStatus(
        response.fields.length > 0
          ? `Detected ${response.fields.length} field${response.fields.length === 1 ? '' : 's'}.`
          : 'No visible form fields found. If the form is inside a popup, open the popup first. If it is inside a cross-origin iframe, browser security may block access.',
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to scan this page.';
      setStatus(message);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFill = async () => {
    if (!selectedProfile) {
      setStatus('The selected profile could not be loaded.');
      return;
    }

    setIsFilling(true);
    setStatus('Filling matched fields. Final review and submit stay with you.');

    try {
      console.log('[Job Autofill Assistant] Sending FILL_FORM', {
        selectedProfileId,
        fullName: selectedProfile.fullName,
        email: selectedProfile.email,
        savedAnswersCount: Object.keys(savedAnswers).length,
      });

      const response = await sendMessageToActiveTab<FillFormRequest, FillFormResponse>({
        type: 'FILL_FORM',
        profile: selectedProfile,
        savedAnswers,
      });

      setDetectedFields(response.fields);
      setStatus(`Filled ${response.filledCount} field(s), skipped ${response.skippedCount}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fill fields on this page.';
      setStatus(message);
    } finally {
      setIsFilling(false);
    }
  };

  const openSettings = () => {
    void chrome.runtime.openOptionsPage();
  };

  return (
    <div className="w-[380px] bg-slate-100 text-slate-900">
      <div className="space-y-4 p-4">
        <div className="rounded-2xl bg-white p-4 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Job Autofill Assistant
          </p>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">Fill forms faster.</h1>
          <p className="mt-1 text-sm text-slate-600">Review before submitting.</p>
        </div>

        <ProfileSelector
          options={PROFILE_OPTIONS}
          selectedProfileId={selectedProfileId}
          onChange={handleProfileChange}
        />

        <ActionButtons
          isScanning={isScanning}
          isFilling={isFilling}
          canFill={detectedFields.length > 0}
          onScan={handleScan}
          onFill={handleFill}
          onOpenSettings={openSettings}
        />

        <StatusMessage status={status} warning={APP_WARNING} />

        <DetectedFields fields={detectedFields} stats={reviewStats} />
      </div>
    </div>
  );
}

export default Popup;
