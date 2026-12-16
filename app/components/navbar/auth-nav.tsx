"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

import { UserMenu } from "@/components/app/user-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { hasAdminAreaAccess } from "@/lib/permissions";

type AuthNavProps = {
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
};

export function AuthNav({ variant = "desktop", onNavigate }: AuthNavProps) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return variant === "mobile" ? (
      <Skeleton className="h-24 w-full rounded-xl" />
    ) : (
      <Skeleton className="size-10 rounded-full" />
    );
  }

  if (session?.user?.id) {
    return (
      <>
        {variant === "desktop" && (
          <Link
            href="/dashboard"
            className="rounded-lg bg-primary px-4 py-3 font-semibold text-[#1f1f23]"
          >
            Mein Chor
          </Link>
        )}
        <UserMenu
          user={{
            name: session.user.name,
            email: session.user.email,
            firstname: session.user.firstname,
            lastname: session.user.lastname,
          }}
          showAdmin={hasAdminAreaAccess(session.user.role)}
          variant={variant}
          onNavigate={onNavigate}
        />
      </>
    );
  }

  if (variant === "mobile") {
    return (
      <div className="flex flex-col gap-3">
        <Link
          href="/auth/sign-in"
          onNavigate={onNavigate}
          className="flex items-center rounded-lg border border-primary/45 bg-transparent p-3 text-lg text-foreground transition-colors hover:border-primary hover:bg-primary/10"
        >
          Als Mitglied anmelden
        </Link>
        <Link
          href="/auth/sign-up"
          onNavigate={onNavigate}
          className="flex items-center gap-2 rounded-lg bg-primary p-3 text-lg text-[#1F1F23] shadow-md transition-colors hover:bg-primary/90"
        >
          Mitglied werden
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        size="xl"
        variant="ghost"
        asChild
        className="min-h-11 bg-primary text-[#1f1f23] hover:bg-primary/90"
      >
        <Link href="/auth/sign-in">Anmelden</Link>
      </Button>
      <Button
        size="xl"
        asChild
        variant="ghost"
        className="min-h-11 border-primary/60 text-[#F4F1EB] hover:text-white"
      >
        <Link href="/auth/sign-up">Mitglied werden</Link>
      </Button>
    </div>
  );
}
