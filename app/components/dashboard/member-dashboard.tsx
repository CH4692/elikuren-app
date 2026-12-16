import { MemberHelp } from "./member-help";
import Link from "next/link";
import {
  ChevronRight,
  FileMusic,
  Headphones,
  CalendarDays,
  UserRound,
} from "lucide-react";
import {
  ActiveConcertCard,
  type ActiveConcertSummary,
} from "@/components/app/active-concert-card";

type MemberDashboardProps = {
  firstname: string | null;
  activeConcert: ActiveConcertSummary | null;
};

const tasks = [
  {
    href: "/library/scores",
    title: "Noten öffnen",
    detail: "Konzertprogramm und alle Noten",
    icon: FileMusic,
  },
  {
    href: "/library/audio",
    title: "Stimme üben",
    detail: "Übungsstücke und Mitschnitte hören",
    icon: Headphones,
  },
];

export function MemberDashboard({
  firstname,
  activeConcert,
}: MemberDashboardProps) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-3xl font-semibold">
          Hallo{firstname?.trim() ? " " + firstname.trim() : ""}!
        </h1>
        <p className="mt-2 text-lg text-[#514c43]">
          Was möchtest du heute machen?
        </p>
      </header>
      <nav aria-label="Noten und Übungen" className="grid gap-3 sm:grid-cols-2">
        {tasks.map(({ href, title, detail, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 rounded-2xl bg-[#1e3a2f] p-4 text-white shadow-sm hover:bg-[#29513f] focus-visible:outline-4 focus-visible:outline-offset-4 sm:p-6"
          >
            <Icon aria-hidden className="size-8 shrink-0 text-[#f4d794]" />
            <span className="flex-1">
              <strong className="block text-xl">{title}</strong>
              <span className="mt-1 block text-[#f4f1eb]">{detail}</span>
            </span>
            <ChevronRight aria-hidden className="shrink-0" />
          </Link>
        ))}
      </nav>
      <div className="divide-y divide-[#ded8cd] rounded-2xl border border-[#ded8cd] bg-white">
        <Link
          href="/proben"
          className="flex items-center gap-3 p-4 hover:underline"
        >
          <CalendarDays aria-hidden /> Probenzeit und Ort{" "}
          <ChevronRight className="ml-auto" aria-hidden />
        </Link>
        <Link
          href="/profile"
          className="flex items-center gap-3 p-4 hover:underline"
        >
          <UserRound aria-hidden /> Mein Profil{" "}
          <ChevronRight className="ml-auto" aria-hidden />
        </Link>
      </div>
      {activeConcert && (
        <ActiveConcertCard concert={activeConcert} description="" />
      )}
      <MemberHelp />
    </div>
  );
}
