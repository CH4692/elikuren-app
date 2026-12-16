"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

type PdfPreviewProps = {
  fileId: string;
  title: string;
  open: boolean;
  controls?: ReactNode;
  onClose: () => void;
};

const toolbarBtnClass =
  "min-h-11 min-w-11 text-base text-[#f4f1eb] hover:bg-white/10 hover:text-white";

export function PdfPreview({
  fileId,
  title,
  open,
  onClose,
  controls,
}: PdfPreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [downloadError, setDownloadError] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    element.showModal();
    return () => element.close();
  }, [open]);
  const [url, setUrl] = useState<string | null>(null);
  const [expiresIn, setExpiresIn] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function loadUrl() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/files/${fileId}/url?disposition=inline`);
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          detail?: string;
        };
        throw new Error(body.detail ?? "Vorschau nicht verfügbar");
      }
      const data = (await res.json()) as {
        url: string;
        expiresIn?: number | null;
      };
      setUrl(data.url);
      setExpiresIn(typeof data.expiresIn === "number" ? data.expiresIn : 0);
    } catch (err) {
      setUrl(null);
      setError(err instanceof Error ? err.message : "Fehler");
    } finally {
      setLoading(false);
    }
  }

  async function downloadPdf() {
    setDownloadError(false);
    setDownloading(true);
    try {
      const res = await fetch(
        `/api/files/${fileId}/url?disposition=attachment`,
      );
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { url: string };
      window.location.assign(data.url);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    void loadUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fileId]);

  useEffect(() => {
    if (!open || !expiresIn) return;
    const refreshMs = Math.max((expiresIn - 30) * 1000, 15_000);
    const timer = window.setTimeout(() => {
      void loadUrl();
    }, refreshMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, expiresIn, url]);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      aria-label={title}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-[#1f1f23] p-0 text-[#f4f1eb] open:flex"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <h2 className="min-w-0 truncate text-base font-semibold">{title}</h2>
        <div className="flex flex-wrap items-center gap-1.5">
          {controls}
          {url ? (
            <Button
              type="button"
              size="xl"
              variant="ghost"
              className={toolbarBtnClass}
              disabled={downloading}
              onClick={() => void downloadPdf()}
            >
              <Download />
              {downloading ? "Lädt …" : "Herunterladen"}
            </Button>
          ) : null}
          <Button
            type="button"
            size="xl"
            variant="ghost"
            className={toolbarBtnClass}
            onClick={onClose}
            aria-label="Schließen"
          >
            <X /> Schließen
          </Button>
        </div>
      </div>
      {downloadError && (
        <p role="alert" className="px-4">
          Herunterladen fehlgeschlagen. Bitte versuche es erneut.
        </p>
      )}
      <div className="min-h-0 flex-1 overflow-hidden bg-[#0f0f11] p-3">
        <div className="h-full overflow-hidden rounded-xl bg-white shadow-lg">
          {loading ? (
            <p className="p-6 text-sm text-[#5c574e]">Lade PDF …</p>
          ) : error ? (
            <div className="space-y-3 p-6 text-sm text-[#5c574e]">
              <p>{error}</p>
              <Button onClick={() => void loadUrl()}>Erneut versuchen</Button>
            </div>
          ) : url ? (
            <iframe
              title={title}
              src={url}
              className="h-full w-full border-0"
            />
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
