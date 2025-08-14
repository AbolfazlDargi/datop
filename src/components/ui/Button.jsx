export default function Button({
  children,
  onClick,
  disabled,
  loading,
  type = "button",
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`rounded-xl px-4 py-2 font-medium transition-opacity ${
        disabled || loading
          ? "bg-gray-300 text-gray-500 cursor-not-allowed opacity-50"
          : "bg-blue-600 text-white hover:bg-blue-700"
      }`}
    >
      {loading ? "در حال ارسال…" : children}
    </button>
  );
}
