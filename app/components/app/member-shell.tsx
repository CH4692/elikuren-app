"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MemberShellProps = {
  children: ReactNode;
  className?: string;
  narrow?: boolean;
};

/**
 * Light member portal canvas (separate from the dark marketing site).
 * Fixed public navbar still overlays the top — pt accounts for it.
 */
export function MemberShell({ children, className, narrow }: MemberShellProps) {
  const path = usePathname();
  return (
    <div className="min-h-dvh bg-[var(--admin-canvas,#f7f4ee)] text-[#1f1f23]">
      <main
        className={cn(
          "mx-auto px-4 pb-16 pt-20 sm:px-6 lg:pt-28",
          narrow ? "max-w-3xl" : "max-w-5xl",
          className,
        )}
      >
        {path !== "/dashboard" && (
          <nav aria-label="Mein Chor" className="mb-5 flex flex-wrap gap-2">
            {[
              ["/dashboard", "Übersicht"],
              ["/library/scores", "Noten"],
              ["/library/audio", "Üben"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                className="flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#cbc3b4] bg-white px-2 font-semibold hover:underline aria-current:bg-[#1e3a2f] aria-current:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
        {children}
      </main>
    </div>
  );
}
