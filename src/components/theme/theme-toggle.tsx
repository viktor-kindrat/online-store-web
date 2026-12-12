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
  const label = isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему';

  return (
    <button
      type="button"
      aria-label={mounted ? label : 'Перемкнути тему'}
      title={mounted ? label : undefined}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="flex size-10 items-center justify-center rounded-control transition-colors hover:bg-surface-muted"
    >
      {mounted ? (
        isDark ? (
          <Sun className="size-5" aria-hidden />
        ) : (
          <Moon className="size-5" aria-hidden />
        )
      ) : (
        <SunMoon className="size-5" aria-hidden />
      )}
    </button>
  );
}
