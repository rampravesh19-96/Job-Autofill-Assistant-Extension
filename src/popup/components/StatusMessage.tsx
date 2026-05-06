type StatusMessageProps = {
  status: string;
  warning: string;
};

function StatusMessage({ status, warning }: StatusMessageProps) {
  return (
    <section className="space-y-3">
      <div className="rounded-2xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700 shadow-panel">
        {status}
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
        {warning}
      </div>
    </section>
  );
}

export default StatusMessage;
