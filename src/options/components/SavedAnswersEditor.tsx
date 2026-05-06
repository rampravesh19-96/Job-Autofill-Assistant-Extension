type SavedAnswersEditorProps = {
  savedAnswers: Record<string, string>;
  onChange: (savedAnswers: Record<string, string>) => void;
};

function SavedAnswersEditor({ savedAnswers, onChange }: SavedAnswersEditorProps) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-panel">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Saved Answers</h2>
        <p className="text-sm text-slate-500">
          Reusable responses for common application questions and cover letters.
        </p>
      </div>

      <div className="grid gap-4">
        {Object.entries(savedAnswers).map(([key, value]) => (
          <label key={key}>
            <span className="text-sm font-medium text-slate-700">{key}</span>
            <textarea
              rows={4}
              value={value}
              onChange={(event) => onChange({ ...savedAnswers, [key]: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:bg-white"
            />
          </label>
        ))}
      </div>
    </section>
  );
}

export default SavedAnswersEditor;
