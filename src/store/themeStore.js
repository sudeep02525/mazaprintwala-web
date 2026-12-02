import { create } from 'zustand';

const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
    return 'system';
  } catch (e) {
    return 'system';
  }
};

const getPrefersDark = () => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
};

const getEffectiveDark = (theme) => {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return getPrefersDark();
};

let mediaListenerAttached = false;
let themeTransitionTimer = null;

export const useThemeStore = create((set, get) => ({
  theme: 'system',
  resolvedTheme: 'light',
  isDark: false,
  isMounted: false,

  initTheme: () => {
    if (typeof window === 'undefined') return;

    const storedTheme = getInitialTheme();
    const effectiveDark = getEffectiveDark(storedTheme);

    document.documentElement.classList.toggle('dark', effectiveDark);

    set({
      theme: storedTheme,
      resolvedTheme: effectiveDark ? 'dark' : 'light',
      isDark: effectiveDark,
      isMounted: true,
    });

    if (!mediaListenerAttached) {
      mediaListenerAttached = true;
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleMediaChange = (e) => {
        if (get().theme === 'system') {
          const isSystemDark = Boolean(e.matches);
          document.documentElement.classList.toggle('dark', isSystemDark);
          set({
            resolvedTheme: isSystemDark ? 'dark' : 'light',
            isDark: isSystemDark,
          });
        }
      };

      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleMediaChange);
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(handleMediaChange);
      }
    }
  },

  setTheme: (newTheme, sourceEvent) => {
    if (!['light', 'dark', 'system'].includes(newTheme)) return;

    const effectiveDark = getEffectiveDark(newTheme);

    const applyThemeDOM = () => {
      if (typeof window !== 'undefined') {
        document.documentElement.classList.toggle('dark', effectiveDark);
      }
      set({
        theme: newTheme,
        resolvedTheme: effectiveDark ? 'dark' : 'light',
        isDark: effectiveDark,
      });
    };

    if (typeof window === 'undefined') {
      applyThemeDOM();
      return;
    }

    try {
      localStorage.setItem('theme', newTheme);
      document.cookie = `theme=${newTheme}; path=/; max-age=31536000; SameSite=Lax`;
    } catch (e) {}

    const wasDark = document.documentElement.classList.contains('dark');
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (wasDark === effectiveDark || prefersReducedMotion) {
      applyThemeDOM();
      return;
    }

    if (typeof document.startViewTransition === 'function') {
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;

      if (sourceEvent && (sourceEvent.clientX > 0 || sourceEvent.clientY > 0)) {
        x = sourceEvent.clientX;
        y = sourceEvent.clientY;
      } else if (sourceEvent?.currentTarget?.getBoundingClientRect) {
        const rect = sourceEvent.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      try {
        const transition = document.startViewTransition(() => {
          applyThemeDOM();
        });

        if (transition?.ready) {
          transition.ready
            .then(() => {
              document.documentElement.animate(
                {
                  clipPath: [
                    `circle(0px at ${x}px ${y}px)`,
                    `circle(${endRadius}px at ${x}px ${y}px)`,
                  ],
                },
                {
                  duration: 480,
                  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  pseudoElement: '::view-transition-new(root)',
                }
              );
            })
            .catch(() => {});
        }
        return;
      } catch (e) {
        // Fall through to CSS transition fallback
      }
    }

    document.documentElement.classList.add('theme-transitioning');
    if (themeTransitionTimer) {
      window.clearTimeout(themeTransitionTimer);
    }
    applyThemeDOM();
    themeTransitionTimer = window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
      themeTransitionTimer = null;
    }, 360);
  },
}));
