type ActionButtonsProps = {
  isScanning: boolean;
  isFilling: boolean;
  canFill: boolean;
  onScan: () => void;
  onFill: () => void;
  onOpenSettings: () => void;
};

function ActionButtons({
  isScanning,
  isFilling,
  canFill,
  onScan,
  onFill,
  onOpenSettings,
}: ActionButtonsProps) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-panel">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onScan}
          disabled={isScanning}
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isScanning ? 'Scanning...' : 'Scan Form'}
        </button>
        <button
          type="button"
          onClick={onFill}
          disabled={isFilling || !canFill}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isFilling ? 'Filling...' : 'Fill Form'}
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenSettings}
        className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
      >
        Open Settings
      </button>
    </section>
  );
}

export default ActionButtons;
