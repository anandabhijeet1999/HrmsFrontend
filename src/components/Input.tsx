import { classNames } from "../lib/utils";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string | null;
};

export function Input({ label, hint, error, className, ...props }: Props) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-slate-800">{label}</div>
      <input
        {...props}
        className={classNames(
          "w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition",
          error ? "border-rose-300 focus:border-rose-400" : "border-slate-200 focus:border-slate-400",
          className
        )}
      />
      {error ? (
        <div className="mt-1 text-xs text-rose-600">{error}</div>
      ) : hint ? (
        <div className="mt-1 text-xs text-slate-500">{hint}</div>
      ) : null}
    </label>
  );
}

