import { useState, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";

type Memory = { favorites: string[]; recent?: string };
const empty: Memory = { favorites: [] };
const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener("practice-change", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("practice-change", notify);
  };
};

function read(key: string): Memory {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (
      Array.isArray(data?.favorites) &&
      data.favorites.every((id: unknown) => typeof id === "string")
    ) {
      return {
        favorites: data.favorites,
        recent: typeof data.recent === "string" ? data.recent : undefined,
      };
    }
  } catch {
    /* Storage may be disabled. */
  }
  return empty;
}

export function usePracticeMemory() {
  const { data } = useSession();
  const key = data?.user?.id ? "elikuren:practice:" + data.user.id : "";
  const [temporary, setTemporary] = useState<{ key: string; value: Memory }>();
  const raw = useSyncExternalStore(
    subscribe,
    () => (key ? JSON.stringify(read(key)) : ""),
    () => "",
  );
  const memory: Memory =
    temporary?.key === key ? temporary.value : raw ? JSON.parse(raw) : empty;
  function save(changes: Partial<Memory>) {
    if (!key) return;
    const value = { ...memory, ...changes };
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setTemporary(undefined);
      window.dispatchEvent(new Event("practice-change"));
    } catch {
      setTemporary({ key, value });
    }
  }
  return {
    ...memory,
    ready: Boolean(key),
    temporary: temporary?.key === key,
    remember: (recent: string) => save({ recent }),
    toggle: (id: string) =>
      save({
        favorites: memory.favorites.includes(id)
          ? memory.favorites.filter((item) => item !== id)
          : [...memory.favorites, id],
      }),
  };
}
