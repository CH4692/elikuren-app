"use client";

import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

import { EmailTypoHint } from "@/components/form/email-typo-hint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { checkEmailAddress } from "@/lib/email-address";

const fieldClass =
  "h-12 min-w-0 rounded-lg border-[#C8A24D]/35 bg-[#121216] text-base text-[#F4F1EB] placeholder:text-[#F4F1EB]/40";

export function MembershipRequestForm() {
  const [isSending, setIsSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);

  function updateEmail(value: string) {
    setEmail(value);
    const checked = checkEmailAddress(value);
    setEmailSuggestion(checked.ok ? checked.suggestion : null);
    if (!value.trim()) {
      setError(null);
      return;
    }
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    setError(null);
  }

  if (done) {
    return (
      <div className="w-full max-w-lg rounded-2xl border border-[#C8A24D]/40 bg-[#1F1F23]/95 p-6 text-[#F4F1EB] shadow-xl backdrop-blur-sm sm:p-7">
        <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
          Anfrage eingegangen
        </h1>
        <p className="mt-2 text-base leading-relaxed text-[#F4F1EB]/75">
          Vielen Dank! Der Vorstand prüft deine Anfrage. Nach der Freigabe
          bekommst du eine E-Mail. Darin steht, wie du dich anmelden kannst.
        </p>
        <Link
          href="/home"
          className="mt-5 inline-block text-base text-[#C8A24D] underline-offset-4 hover:underline"
        >
          Zur Startseite
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg flex-col rounded-2xl border border-[#C8A24D]/40 bg-[#1F1F23]/95 p-5 text-[#F4F1EB] shadow-xl backdrop-blur-sm sm:p-6">
      <header className="shrink-0">
        <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
          Mitglied werden
        </h1>
        <p className="mt-1.5 text-base leading-snug text-[#F4F1EB]/75">
          Der Vorstand schaltet dich frei und informiert dich per E-Mail.
        </p>
      </header>

      <form
        className="mt-4 flex min-h-0 flex-1 flex-col gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          const emailCheck = checkEmailAddress(email);
          if (!emailCheck.ok) {
            setError(
              emailCheck.error ?? "Bitte eine gültige E-Mail-Adresse eingeben.",
            );
            setEmailSuggestion(null);
            return;
          }
          setError(null);
          setEmailSuggestion(emailCheck.suggestion);
          setIsSending(true);
          const form = new FormData(event.currentTarget);
          try {
            const res = await fetch("/api/membership-requests", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                firstname: String(form.get("firstname") ?? ""),
                lastname: String(form.get("lastname") ?? ""),
                email: emailCheck.normalized,
                voice: String(form.get("voice") ?? ""),
                message: String(form.get("message") ?? ""),
              }),
            });
            const data = (await res.json()) as { detail?: string };
            if (!res.ok) {
              setError(data.detail ?? "Anfrage fehlgeschlagen");
              return;
            }
            setDone(true);
            toast.success("Anfrage gesendet");
          } catch {
            setError("Netzwerkfehler – bitte später erneut versuchen.");
          } finally {
            setIsSending(false);
          }
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="firstname" className="text-base text-[#F4F1EB]/85">
              Vorname
            </Label>
            <Input
              id="firstname"
              name="firstname"
              required
              autoComplete="given-name"
              className={fieldClass}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lastname" className="text-base text-[#F4F1EB]/85">
              Nachname
            </Label>
            <Input
              id="lastname"
              name="lastname"
              required
              autoComplete="family-name"
              className={fieldClass}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="space-y-1 sm:col-span-1">
            <Label htmlFor="email" className="text-base text-[#F4F1EB]/85">
              E-Mail
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
                setEmailSuggestion(null);
              }}
              onBlur={() => updateEmail(email)}
              className={fieldClass}
            />
            <EmailTypoHint suggestion={emailSuggestion} onApply={updateEmail} />
          </div>
        </div>
        <details>
          <summary className="cursor-pointer py-3 font-medium text-primary">
            Stimmlage und Nachricht ergänzen (optional)
          </summary>
          <div className="space-y-1">
            <Label htmlFor="voice" className="text-base text-[#F4F1EB]/85">
              Stimmlage{" "}
              <span className="font-normal text-[#F4F1EB]/45">(optional)</span>
            </Label>
            <Input
              id="voice"
              name="voice"
              placeholder="z. B. Alt"
              className={fieldClass}
            />
          </div>
          <div className="mt-3 space-y-1">
            <Label htmlFor="message" className="text-base text-[#F4F1EB]/85">
              Nachricht{" "}
              <span className="font-normal text-[#F4F1EB]/45">(optional)</span>
            </Label>
            <Textarea
              id="message"
              name="message"
              rows={2}
              placeholder="Kurz zu dir und deiner Chorerfahrung"
              className="min-h-[4.5rem] resize-none rounded-lg border-[#C8A24D]/35 bg-[#121216] text-base text-[#F4F1EB] placeholder:text-[#F4F1EB]/40"
            />
          </div>
        </details>
        {error ? (
          <p role="alert" className="text-base text-red-300">
            {error}
          </p>
        ) : null}

        <div className="mt-1 flex flex-col gap-2">
          <Button
            type="submit"
            disabled={isSending}
            className="h-12 text-base bg-[#C8A24D] text-[#1F1F23] hover:bg-[#d4b35e]"
          >
            {isSending ? "Wird gesendet…" : "Anfrage absenden"}
          </Button>
          <p className="text-center text-base text-[#F4F1EB]/80">
            Bereits Mitglied?{" "}
            <Link
              href="/auth/sign-in"
              className="text-[#C8A24D] underline-offset-2 hover:underline"
            >
              Jetzt anmelden
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
