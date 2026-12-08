import { Logo } from "@/components/brand/logo";

export function AuthCard({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-dayglow-line bg-white shadow-glow-lg md:grid-cols-[1.05fr_0.95fr]">
        <aside className="hidden bg-gradient-to-br from-dayglow-yellow to-[#FFE97A] p-10 text-dayglow-ink md:flex md:flex-col md:justify-between">
          <Logo href="/" />
          <div>
            <h1 className="text-5xl font-extrabold leading-[1.02] tracking-[-0.05em]">
              Make every day glow.
            </h1>
            <p className="mt-5 max-w-sm text-sm font-semibold leading-7 text-black/65">
              Tasks, notes, goals, habits and analytics in one workspace,
              backed by Supabase Auth and PostgreSQL.
            </p>
          </div>
          <p className="text-xs font-bold text-black/55">
            Private user data protected with Row Level Security.
          </p>
        </aside>
        <section className="p-6 md:p-10">
          <div className="mb-8 md:hidden">
            <Logo href="/" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">{title}</h2>
          <p className="mt-2 text-sm font-semibold leading-6 text-neutral-500">
            {subtitle}
          </p>
          <div className="mt-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
