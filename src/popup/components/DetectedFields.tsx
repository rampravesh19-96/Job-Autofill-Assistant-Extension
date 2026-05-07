import type { ConfidenceLevel, DetectedFieldMatch } from '../../types/detectedField';

const confidenceStyles: Record<ConfidenceLevel, string> = {
  high: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-rose-100 text-rose-700',
  unknown: 'bg-slate-200 text-slate-700',
};

type DetectedFieldsProps = {
  fields: DetectedFieldMatch[];
  stats: {
    fillableCount: number;
    needsReviewCount: number;
    skippedCount: number;
    employmentFieldsCount: number;
    compensationFieldsCount: number;
  };
};

function DetectedFields({ fields, stats }: DetectedFieldsProps) {
  const copyValue = async (value: string) => {
    await navigator.clipboard.writeText(value);
  };

  const getPreview = (value: string) =>
    value.length > 120 ? `${value.slice(0, 117)}...` : value;

  return (
    <section className="rounded-2xl bg-white p-4 shadow-panel">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Detected Fields</h2>
          <p className="text-xs text-slate-500">Visible fields mapped from the current page.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {fields.length}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
        <div className="rounded-xl bg-slate-50 p-2">Fillable: {stats.fillableCount}</div>
        <div className="rounded-xl bg-slate-50 p-2">Needs review: {stats.needsReviewCount}</div>
        <div className="rounded-xl bg-slate-50 p-2">Skipped: {stats.skippedCount}</div>
        <div className="rounded-xl bg-slate-50 p-2">Employment: {stats.employmentFieldsCount}</div>
        <div className="rounded-xl bg-slate-50 p-2">Compensation: {stats.compensationFieldsCount}</div>
      </div>

      <div className="mt-3 max-h-80 space-y-3 overflow-y-auto pr-1">
        {fields.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-sm text-slate-500">
            Run a scan to see detected fields and suggested values.
          </div>
        ) : (
          fields.map((field) => (
            <article key={field.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {field.labelText || field.placeholder || field.name || 'Untitled field'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {field.inputType} • {field.tagName.toLowerCase()}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold capitalize ${confidenceStyles[field.match.confidence]}`}
                >
                  {field.match.confidence}
                </span>
              </div>

              <div className="mt-3 grid gap-2 text-xs text-slate-600">
                <p>
                  <span className="font-semibold text-slate-700">Category:</span>{' '}
                  {field.match.category === 'long-answer' ? 'Long answer' : field.match.category ?? 'general'}
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Matched key:</span>{' '}
                  {field.match.profileKey ?? 'None'}
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Value preview:</span>{' '}
                  {field.match.valuePreview ? getPreview(field.match.valuePreview) : 'No value configured'}
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Reason:</span> {field.match.reason}
                </p>
                {field.match.sensitive ? (
                  <p>
                    <span className="font-semibold text-slate-700">Warning:</span> Sensitive field - review
                  </p>
                ) : null}
                {typeof field.match.employmentIndex === 'number' ? (
                  <p>
                    <span className="font-semibold text-slate-700">Employment index:</span>{' '}
                    {field.match.employmentIndex}
                  </p>
                ) : null}
              </div>

              {field.match.valuePreview ? (
                <button
                  type="button"
                  onClick={() => void copyValue(field.match.valuePreview)}
                  className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Copy Suggested Value
                </button>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default DetectedFields;
