export default function Field({ label, children, error }) {
  return (
    <div className="space-y-2">
      <label className="block text-right font-medium text-gray-700">
        {label}
      </label>
      {children}
      {error && <p className="text-right text-sm text-red-600">{error}</p>}
    </div>
  );
}
