'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'react-feather';

function subscribeToTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): 'dark' | 'light' {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getServerThemeSnapshot(): null {
  return null;
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  if (theme === null) return <div className="h-[41.6px] w-10" />;

  const isDark = theme === 'dark';

  const toggleTheme = () => {
    const nextTheme = !isDark;

    if (nextTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
      className="border-(--color-border) border p-2 rounded-lg"
    >
      {isDark ? (
        <Sun className="w-5 stroke-(--foreground)" />
      ) : (
        <Moon className="w-5 stroke-(--foreground)" />
      )}
    </button>
  );
}
