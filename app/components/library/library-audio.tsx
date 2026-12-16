"use client";

import { PracticePlayer } from "./practice-player";
import { usePracticeMemory } from "./practice-memory";
import { Heart, Headphones } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { EmptyState } from "@/components/app/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AUDIO_TYPE_OPTIONS as AUDIO_TYPE_BASE,
  besetzungLabel,
  recordingPart,
} from "@/lib/voice-options";

type AudioItem = {
  id: string;
  title: string;
  composer: string;
  audio_type: string;
  voice_group: string | null;
  is_my_voice: boolean;
  stored_file_id: string;
  original_name: string;
  concert_id: string | null;
  concert_title: string | null;
};

type ConcertRow = {
  id: string;
  title: string;
  date: string | null;
  is_current: boolean;
  recording_count: number;
};

const AUDIO_TYPE_OPTIONS = [
  { value: "", label: "Alle Stimmen und Aufnahmen" },
  ...AUDIO_TYPE_BASE.filter((o) => o.value !== "CONCERT_RECORDING"),
] as const;

const selectClass =
  "flex h-12 max-w-full rounded-xl border border-[#ebe4d8] bg-white/80 px-3 py-2 text-base text-[#1f1f23]";

const tabClass = (active: boolean) =>
  `min-h-11 rounded-xl px-3 py-1.5 text-base transition ${
    active
      ? "bg-[#1f1f23] text-white"
      : "bg-white/80 text-[#5c574e] border border-[#ebe4d8]"
  }`;

function audioTypeLabel(value: string) {
  return AUDIO_TYPE_BASE.find((o) => o.value === value)?.label ?? value;
}

export function LibraryAudio() {
  const memory = usePracticeMemory();
  const [savedOnly, setSavedOnly] = useState(false);
  const [tab, setTab] = useState<"practice" | "concerts">("practice");
  const [items, setItems] = useState<AudioItem[]>([]);
  const [concerts, setConcerts] = useState<ConcertRow[]>([]);
  const [selectedConcertId, setSelectedConcertId] = useState<string>("");
  const [q, setQ] = useState("");
  const [audioType, setAudioType] = useState("");

  const [activeId, setActiveId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setFailed(false);
      try {
        if (tab === "concerts" && !selectedConcertId) {
          const res = await fetch("/api/library/concerts");
          if (!res.ok) throw new Error("load failed");
          const data = (await res.json()) as { items: ConcertRow[] };
          if (!cancelled) setConcerts(data.items);
          return;
        }

        const params = new URLSearchParams();
        if (tab === "practice") {
          params.set("section", "practice");
        } else {
          params.set("section", "concerts");
          if (selectedConcertId) params.set("concertId", selectedConcertId);
        }
        const qs = params.toString();
        const res = await fetch(`/api/library/audio${qs ? `?${qs}` : ""}`);
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as { items: AudioItem[] };
        if (!cancelled) setItems(data.items);
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tab, selectedConcertId]);

  const practiceGroups = useMemo(() => {
    if (tab !== "practice") return [];
    const map = new Map<string, AudioItem[]>();
    for (const item of items) {
      const key = item.title.trim() || item.original_name;
      const list = map.get(key) ?? [];
      if (item.is_my_voice) list.unshift(item);
      else list.push(item);
      map.set(key, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "de"));
  }, [items, tab]);

  const recent = items.find((item) => item.id === memory.recent);
  const query = q.trim().toLowerCase();
  const matchesSearch = (item: AudioItem) =>
    [item.title, item.composer].join(" ").toLowerCase().includes(query);
  const recordings = tab === "concerts" ? items.filter(matchesSearch) : [];
  const visibleGroups = practiceGroups.flatMap(([title, all]) => {
    const favorite = all.find((track) => memory.favorites.includes(track.id));
    if (savedOnly && !favorite) return [];
    const tracks = all.filter(
      (item) =>
        matchesSearch(item) &&
        (!audioType ||
          item.audio_type === audioType ||
          recordingPart(item.audio_type, item.voice_group) === audioType),
    );
    return tracks.length ? [{ title, tracks, favorite, first: all[0] }] : [];
  });
  return (
    <div className="space-y-4 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={tab === "practice"}
          className={tabClass(tab === "practice")}
          onClick={() => {
            setSavedOnly(false);
            setTab("practice");
            setActiveId(null);
            setSelectedConcertId("");
            setQ("");
            setAudioType("");
          }}
        >
          Übungsstücke
        </button>
        <button
          type="button"
          aria-pressed={tab === "concerts"}
          className={tabClass(tab === "concerts")}
          onClick={() => {
            setSavedOnly(false);
            setTab("concerts");
            setActiveId(null);
            setSelectedConcertId("");
            setQ("");
            setAudioType("");
          }}
        >
          Mitschnitte
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        {(tab === "practice" || selectedConcertId) && (
          <Input
            aria-label="Titel oder Komponist suchen"
            value={q}
            onChange={(e) => {
              setActiveId(null);
              setQ(e.target.value);
            }}
            placeholder="Titel oder Komponist suchen"
            type="search"
            className="h-12 max-w-sm text-base placeholder:text-[#655f56] border-[#bdb4a4] bg-white/80"
          />
        )}
        {tab === "practice" ? (
          <select
            className={selectClass}
            value={audioType}
            onChange={(e) => {
              setActiveId(null);
              setAudioType(e.target.value);
            }}
            aria-label="Stimme oder Aufnahme auswählen"
          >
            {AUDIO_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {tab === "practice" && memory.favorites.length > 0 && (
        <button
          className={tabClass(savedOnly)}
          aria-pressed={savedOnly}
          onClick={() => {
            setActiveId(null);
            setSavedOnly(!savedOnly);
          }}
        >
          {savedOnly ? "Alle Stücke anzeigen" : "Nur Favoriten"}
        </button>
      )}
      {memory.temporary && (
        <p role="status">
          Dieser Browser merkt sich deine Auswahl nur bis zum Verlassen der
          Seite.
        </p>
      )}
      {(q || audioType || savedOnly) && (
        <Button
          variant="outline"
          size="xl"
          onClick={() => {
            setSavedOnly(false);
            setActiveId(null);
            setQ("");
            setAudioType("");
          }}
        >
          Suche zurücksetzen
        </Button>
      )}
      {loading ? (
        <p role="status">Aufnahmen werden geladen …</p>
      ) : failed ? (
        <p role="alert">
          Die Aufnahmen konnten nicht geladen werden.{" "}
          <a className="underline" href="/library/audio">
            Erneut versuchen
          </a>
        </p>
      ) : (
        <>
          {tab === "concerts" && !selectedConcertId ? (
            concerts.length === 0 ? (
              <EmptyState
                icon={Headphones}
                title="Keine Konzerte"
                description="Sobald Konzerte angelegt sind, erscheinen Mitschnitte hier."
              />
            ) : (
              <ul className="space-y-2">
                {concerts.map((concert) => (
                  <li
                    key={concert.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ebe4d8] bg-white/80 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-[#1f1f23]">
                        {concert.title}
                      </p>
                      <p className="text-sm text-[#5c574e]">
                        {[
                          concert.date,
                          `${concert.recording_count} Mitschnitte`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {concert.is_current ? (
                        <Badge variant="success">Aktuell</Badge>
                      ) : null}
                      <Button
                        size="xl"
                        className="min-h-11"
                        onClick={() => setSelectedConcertId(concert.id)}
                      >
                        Öffnen
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : null}

          {tab === "concerts" && selectedConcertId ? (
            <div className="space-y-3">
              <Button
                size="xl"
                className="min-h-11"
                variant="secondary"
                onClick={() => {
                  setActiveId(null);
                  setSelectedConcertId("");
                  setQ("");
                  setAudioType("");
                }}
              >
                ← Alle Konzerte
              </Button>
              {recordings.length === 0 ? (
                <EmptyState
                  icon={Headphones}
                  title="Keine Mitschnitte"
                  description={
                    query
                      ? "Versuche einen anderen Titel oder setze die Suche zurück."
                      : "Für dieses Konzert gibt es noch keine Aufnahmen."
                  }
                />
              ) : (
                <ul className="space-y-2">
                  {recordings.map((item) => (
                    <AudioRow
                      key={item.id}
                      item={item}
                      activeId={activeId}
                      onPlay={setActiveId}
                    />
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          {tab === "practice" ? (
            visibleGroups.length === 0 ? (
              <EmptyState
                icon={Headphones}
                title={
                  q || audioType || savedOnly
                    ? "Keine Treffer"
                    : "Kein Übematerial"
                }
                description={
                  q || audioType || savedOnly
                    ? "Setze die Suche zurück, um alle Stücke zu sehen."
                    : "Es ist noch kein Übematerial veröffentlicht."
                }
              />
            ) : (
              <ul className="space-y-4">
                {recent && !savedOnly && !q && !audioType && (
                  <li>
                    <button
                      className="w-full rounded-xl bg-[#1e3a2f] p-4 text-left text-white"
                      onClick={() => {
                        setActiveId(recent.stored_file_id);
                        document
                          .getElementById("track-" + recent.id)
                          ?.scrollIntoView({ block: "center" });
                      }}
                    >
                      Zuletzt geübt ·{" "}
                      <strong>
                        {recent.title} –{" "}
                        {audioTypeLabel(
                          recordingPart(
                            recent.audio_type,
                            recent.voice_group,
                          ) ?? recent.audio_type,
                        )}
                      </strong>{" "}
                      ▶
                    </button>
                  </li>
                )}
                {visibleGroups.map(({ title, tracks, favorite, first }) => (
                  <li
                    key={title}
                    className="rounded-lg border border-[#ebe4d8] bg-white/80 px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-lg font-semibold">{title}</p>
                      {memory.ready && (
                        <button
                          className="flex min-h-11 items-center gap-1 text-sm text-[#704428]"
                          aria-pressed={Boolean(favorite)}
                          aria-label={"Favorit: " + title}
                          onClick={() => {
                            if (favorite && savedOnly) {
                              if (memory.favorites.length === 1)
                                setSavedOnly(false);
                              else if (
                                tracks.some(
                                  (track) => track.stored_file_id === activeId,
                                )
                              )
                                setActiveId(null);
                            }
                            memory.toggle((favorite ?? first).id);
                          }}
                        >
                          <Heart
                            aria-hidden
                            className="size-5"
                            fill={favorite ? "currentColor" : "none"}
                          />
                          Favorit
                        </button>
                      )}
                    </div>
                    <ul className="divide-y divide-[#ded8cd]">
                      {tracks.map((item) => (
                        <AudioRow
                          key={item.id}
                          item={item}
                          activeId={activeId}
                          onPlay={setActiveId}
                          remember={() => memory.remember(item.id)}
                          compact
                        />
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </>
      )}
    </div>
  );
}

function AudioRow({
  item,
  activeId,
  onPlay,
  remember,
  compact,
}: {
  item: AudioItem;
  activeId: string | null;
  onPlay: (fileId: string | null) => void;
  remember?: () => void;
  compact?: boolean;
}) {
  const part = recordingPart(item.audio_type, item.voice_group);
  const label = audioTypeLabel(part ?? item.audio_type);
  const details = [
    !compact && item.composer,
    part &&
      part !== item.audio_type &&
      item.audio_type !== "OTHER" &&
      audioTypeLabel(item.audio_type),
    item.voice_group &&
      !recordingPart("", item.voice_group) &&
      besetzungLabel(item.voice_group),
    item.concert_title,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <li
      id={"track-" + item.id}
      className={
        compact
          ? "flex flex-wrap items-center justify-between gap-2 py-3"
          : "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ebe4d8] bg-white/80 px-4 py-3"
      }
    >
      <div>
        {!compact ? (
          <p className="font-medium text-[#1f1f23]">{item.title}</p>
        ) : null}
        <p className="font-semibold text-[#1f1f23]">{label}</p>
        {details && <p className="text-sm text-[#5c574e]">{details}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {item.is_my_voice ? (
          <Badge variant="success">Meine Stimme</Badge>
        ) : null}
        <Button
          size="xl"
          className="min-h-11"
          aria-label={`${activeId === item.stored_file_id ? "Schließen" : "Abspielen"}: ${item.title}, ${label}`}
          variant={activeId === item.stored_file_id ? "secondary" : "default"}
          onClick={() =>
            onPlay(
              activeId === item.stored_file_id ? null : item.stored_file_id,
            )
          }
        >
          {activeId === item.stored_file_id ? "Schließen" : "Abspielen"}
        </Button>
      </div>
      {activeId === item.stored_file_id && (
        <PracticePlayer
          key={activeId}
          title={item.title}
          fileId={activeId}
          onStarted={remember}
        />
      )}
    </li>
  );
}
