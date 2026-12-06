'use client';

import { Moon, Sun, SunMoon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      aria-label="Перемкнути тему"
      title={isDark ? 'Перейти до світлої теми' : 'Перейти до темної теми'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="inline-flex items-center gap-2 rounded-control border border-border px-3 py-1.5 transition-colors hover:border-border-strong hover:bg-surface-muted"
    >
      {mounted ? (
        isDark ? (
          <>
            <Sun className="size-4" aria-hidden />
            Світла
          </>
        ) : (
          <>
            <Moon className="size-4" aria-hidden />
            Темна
          </>
        )
      ) : (
        <SunMoon className="size-4" aria-hidden />
      )}
    </button>
  );
}
