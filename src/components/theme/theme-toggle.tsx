'use client';

import { Moon, Sun, SunMoon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';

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
    <Button
      variant="outline"
      size="sm"
      aria-label="Перемкнути тему"
      title={isDark ? 'Перейти до світлої теми' : 'Перейти до темної теми'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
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
    </Button>
  );
}
