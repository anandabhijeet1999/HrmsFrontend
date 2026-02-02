import { classNames } from "../lib/utils";

export function Card({
  title,
  description,
  right,
  children,
  className
}: {
  title: string;
  description?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={classNames("rounded-2xl bg-white p-6 shadow-soft ring-1 ring-slate-100", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

