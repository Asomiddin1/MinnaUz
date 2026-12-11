'use client';

import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { useAnimatedTheme } from '@/lib/theme';

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { theme, ref, toggleSwitchTheme } = useAnimatedTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = theme === 'dark';

  return (
    <motion.button
      ref={ref}
      type="button"
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.05 }}
      onClick={() => void toggleSwitchTheme()}
      aria-label={!mounted ? 'Toggle theme' : isDark ? 'Light mode' : 'Dark mode'}
      className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card/70 text-foreground transition-colors hover:bg-secondary cursor-pointer"
    >
      {!mounted ? (
        <span className="h-4 w-4" />
      ) : isDark ? (
        <motion.div
          key="moon"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Moon className="h-4 w-4" />
        </motion.div>
      ) : (
        <motion.div
          key="sun"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Sun className="h-4 w-4" />
        </motion.div>
      )}
    </motion.button>
  );
}