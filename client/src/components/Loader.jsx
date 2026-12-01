export default function Loader({ label = 'Loading' }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-gray-50 dark:bg-grey-900" role="status" aria-label={label}>
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-14 w-14">
          <span className="absolute inset-0 rounded-full border-4 border-violet-200 dark:border-violet-900/40" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-violet-600" />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}…</p>
      </div>
    </div>
  );
}
