"use client";

import { useEffect, useState } from "react";

function identity(data) {
  return data;
}

export function selectList(data) {
  if (!Array.isArray(data)) throw new Error("Invalid list response");
  return data;
}

export function useStoreResource(path, select = identity) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(process.env.NEXT_PUBLIC_BACKENDURL + path, {
          signal: controller.signal,
        });
        if (!response.ok) {
          if (!controller.signal.aborted) setResult({ path, attempt, status: response.status === 404 ? "missing" : "error" });
          return;
        }
        const data = select(await response.json());
        if (!controller.signal.aborted) setResult({ path, attempt, status: "ready", data });
      } catch {
        if (!controller.signal.aborted) setResult({ path, attempt, status: "error" });
      }
    }

    load();
    return () => controller.abort();
  }, [path, attempt, select]);

  const current = result?.path === path && result.attempt === attempt ? result : { status: "loading" };
  return { ...current, retry: () => setAttempt((value) => value + 1) };
}
