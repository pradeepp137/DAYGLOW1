import { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  action
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm font-semibold text-neutral-500">
          {subtitle}
        </p>
      </div>
      {action ? <div className="flex gap-2">{action}</div> : null}
    </div>
  );
}
