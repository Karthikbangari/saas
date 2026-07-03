import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 font-semibold text-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground text-sm font-bold"
      >
        V
      </span>
      <span className="text-lg tracking-tight">Vouch</span>
    </Link>
  );
}
