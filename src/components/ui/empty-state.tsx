import { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-dayglow-line bg-dayglow-cream px-6 py-14 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-white text-[#A78300] shadow-sm">
        {icon}
      </div>
      <h3 className="text-lg font-extrabold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-neutral-600">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
