"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PdfPreview } from "./pdf-preview";

type Score = {
  title: string;
  composer: string;
  stored_file_id: string;
  original_name: string;
};

export function PracticePlayer({
  fileId,
  title,
  onStarted,
}: {
  fileId: string;
  title: string;
  onStarted?: () => void;
}) {
  const [url, setUrl] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loop, setLoop] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState<Score>();
  const [scores, setScores] = useState<Score[]>();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch(
          "/api/files/" + fileId + "/url?disposition=inline",
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) setUrl(data.url || "error");
      } catch {
        if (!controller.signal.aborted) setUrl("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [fileId, attempt]);

  async function chooseScore() {
    if (scores) {
      setScores(undefined);
      return;
    }
    setSearching(true);
    setError("");
    try {
      const res = await fetch("/api/library/scores");
      if (!res.ok) throw new Error();
      const { items }: { items: Score[] } = await res.json();
      const matches = items.filter(
        (item) =>
          item.title.trim().toLowerCase() === title.trim().toLowerCase(),
      );
      if (matches.length === 1) {
        setScore(matches[0]);
        return;
      }
      setScores(items);
      setQuery(matches.length ? title : "");
    } catch {
      setError(
        "Die Noten konnten nicht geladen werden. Bitte versuche es erneut.",
      );
    } finally {
      setSearching(false);
    }
  }
  const results = scores?.filter((item) =>
    [item.title, item.composer]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  if (!url) return <p role="status">Aufnahme wird geladen …</p>;
  if (url === "error")
    return (
      <div role="alert">
        Aufnahme nicht verfügbar.{" "}
        <Button
          size="xl"
          onClick={() => {
            setUrl("");
            setAttempt((n) => n + 1);
          }}
        >
          Erneut versuchen
        </Button>
      </div>
    );
  return (
    <div className="w-full min-w-0 space-y-3">
      <audio
        ref={audio}
        controls
        autoPlay
        loop={loop}
        className="w-full min-w-0"
        src={url}
        onPlaying={() => {
          setPlaying(true);
          onStarted?.();
        }}
        onPause={() => setPlaying(false)}
        onError={() => setUrl("error")}
      />
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input
            className="size-5 accent-[#1e3a2f]"
            type="checkbox"
            checked={loop}
            onChange={(event) => setLoop(event.target.checked)}
          />
          Stück wiederholen
        </label>
        <Button
          variant="outline"
          className="min-h-11"
          size="xl"
          disabled={searching}
          onClick={chooseScore}
        >
          {searching
            ? "Noten laden …"
            : scores
              ? "Auswahl schließen"
              : "Noten mitlesen"}
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {scores && (
        <div className="space-y-2">
          <p>Wähle die passenden Noten aus.</p>
          <input
            type="search"
            aria-label="Noten suchen"
            className="w-full rounded-xl border p-3"
            placeholder="Titel oder Komponist"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="max-h-60 overflow-auto">
            {results?.map((item) => (
              <button
                key={item.stored_file_id}
                className="block min-h-11 w-full border-b py-2 text-left underline"
                onClick={() => setScore(item)}
              >
                {item.title} · {item.composer || item.original_name}
              </button>
            ))}
            {!results?.length && <p>Keine passenden Noten gefunden.</p>}
          </div>
        </div>
      )}
      {score && (
        <PdfPreview
          open
          fileId={score.stored_file_id}
          title={score.title}
          onClose={() => setScore(undefined)}
          controls={
            <Button
              size="xl"
              onClick={() => {
                const player = audio.current;
                if (!player) return;
                if (!player.paused) player.pause();
                else
                  void player
                    .play()
                    .catch(() => setError("Bitte starte die Aufnahme erneut."));
              }}
            >
              {playing ? "Pause" : "Abspielen"}
            </Button>
          }
        />
      )}
    </div>
  );
}
