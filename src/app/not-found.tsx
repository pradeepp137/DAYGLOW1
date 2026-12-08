import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-6xl font-extrabold text-dayglow-yellow">404</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
          Page not found
        </h1>
        <p className="mt-3 text-sm font-semibold text-neutral-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6">
          <Link href="/dashboard">
            <Button>Go to dashboard</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
