import { classNames } from "../lib/utils";

export function Toast({
  message,
  tone = "info",
  onClose
}: {
  message: string;
  tone?: "info" | "error";
  onClose: () => void;
}) {
  return (
    <div
      className={classNames(
        "fixed bottom-6 right-6 z-50 w-[340px] rounded-2xl p-4 shadow-soft ring-1",
        tone === "error"
          ? "bg-rose-50 text-rose-900 ring-rose-100"
          : "bg-white text-slate-900 ring-slate-100"
      )}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm">
          <div className="font-semibold">{tone === "error" ? "Something went wrong" : "Done"}</div>
          <div className="mt-1 text-slate-600">{message}</div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Close
        </button>
      </div>
    </div>
  );
}

