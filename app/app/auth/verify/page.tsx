export default function VerifyRequestPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 pb-12 pt-28 font-sans dark:bg-black">
      <div className="w-full max-w-md rounded-2xl border border-[#C8A24D]/40 bg-[#1F1F23] p-8 text-[#F4F1EB] shadow-xl">
        <h1 className="text-2xl font-semibold tracking-tight">E-Mail prüfen</h1>
        <p className="mt-3 text-base text-[#F4F1EB]/75">
          Öffne jetzt dein E-Mail-Postfach. Tippe in der neuesten E-Mail vom
          Chor auf den Link, um dich anzumelden.
        </p>
        <p className="mt-5">
          Keine Nachricht? Schau auch im Spam-Ordner nach. Nur freigeschaltete
          Mitglieder erhalten einen Link.
        </p>
        <p className="mt-5">
          <a href="/auth/sign-in" className="text-primary underline">
            E-Mail-Adresse erneut eingeben
          </a>
        </p>
      </div>
    </div>
  );
}
