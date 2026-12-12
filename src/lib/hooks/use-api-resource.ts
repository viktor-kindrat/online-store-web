'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api/client';

interface Settled<TData> {
  path: string;
  version: number;
  data: TData | null;
  error: unknown;
}

export interface ApiResource<TData> {
  data: TData | null;
  error: unknown;
  loading: boolean;
  reload: () => void;
  mutate: (update: (current: TData) => TData) => void;
}

export function useApiResource<TData>(path: string | null): ApiResource<TData> {
  const [settled, setSettled] = useState<Settled<TData> | null>(null);
  const [version, setVersion] = useState(0);
  const [trackedPath, setTrackedPath] = useState(path);

  if (trackedPath !== path) {
    setTrackedPath(path);
    setSettled(null);
  }

  useEffect(() => {
    if (path === null) {
      return;
    }
    const controller = new AbortController();
    api
      .get<TData>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSettled({ path, version, data, error: null });
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setSettled({ path, version, data: null, error: cause });
        }
      });
    return () => controller.abort();
  }, [path, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  const mutate = useCallback((update: (current: TData) => TData): void => {
    setSettled((current) =>
      current?.data ? { ...current, data: update(current.data) } : current,
    );
  }, []);

  const current = path !== null && settled?.path === path ? settled : null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: path !== null && (current === null || current.version !== version),
    reload,
    mutate,
  };
}
