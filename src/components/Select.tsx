import { classNames } from "../lib/utils";

type Props = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string | null;
};

export function Select({ label, error, className, children, ...props }: Props) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-slate-800">{label}</div>
      <select
        {...props}
        className={classNames(
          "w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition",
          error ? "border-rose-300 focus:border-rose-400" : "border-slate-200 focus:border-slate-400",
          className
        )}
      >
        {children}
      </select>
      {error ? <div className="mt-1 text-xs text-rose-600">{error}</div> : null}
    </label>
  );
}

