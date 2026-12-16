"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import Link from "next/link";

export function MemberHelp() {
  const [url, setUrl] = useState("");
  return (
    <details
      className="rounded-2xl border border-[#ded8cd] bg-white px-4"
      onToggle={(event) => {
        if (event.currentTarget.open)
          setUrl(new URL("/dashboard", location.origin).href);
      }}
    >
      <summary className="cursor-pointer py-4 font-medium">
        Hilfe, Handy-Verknüpfung und QR-Code
      </summary>
      <div className="grid gap-5 pb-5 sm:grid-cols-2">
        <div className="space-y-3">
          <h2 className="font-semibold">Mein Chor auf dem Handy</h2>
          <p>
            Öffne diese Übersicht im Browser deines Handys. So legst du ein
            Symbol auf dem Startbildschirm ab.
          </p>
          <p>
            <strong>iPhone</strong> · In Safari auf „Teilen“ und dann auf „Zum
            Home-Bildschirm“ tippen.
          </p>
          <p>
            <strong>Android</strong> · In Chrome das Menü mit den drei Punkten
            öffnen und „Zum Startbildschirm hinzufügen“ wählen.
          </p>
          <Link
            className="inline-flex min-h-11 items-center underline"
            href="/contact"
          >
            Ich brauche Hilfe – Kontakt zum Chor
          </Link>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold">Zugang für die Chorprobe</h2>
          <p>
            Zeige diesen Code zum Scannen mit der Handykamera. Jedes Mitglied
            meldet sich mit der eigenen E-Mail-Adresse an.
          </p>
          {url && (
            <QRCodeSVG
              value={url}
              size={208}
              marginSize={4}
              className="max-w-full h-auto"
              title="Link zum Mitgliederbereich"
            />
          )}
          <p className="break-all">{url}</p>
        </div>
      </div>
    </details>
  );
}
