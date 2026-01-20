"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme, Theme } from "@/components/providers/ThemeProvider";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./DropdownMenu";

export interface ThemeToggleProps {
  variant?: "icon" | "button" | "dropdown";
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({
  variant = "icon",
  className,
  showLabel = false,
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, toggleTheme, mounted } = useTheme();
  const reducedMotion = useReducedMotion();

  // Avoid hydration mismatch
  if (!mounted) {
    return (
      <div
        className={cn(
          "w-10 h-10 rounded-lg bg-background-tertiary animate-pulse",
          className
        )}
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  // Icon variants
  const sunIcon = (
    <motion.span
      className="material-symbols-outlined text-[20px]"
      initial={reducedMotion ? {} : { scale: 0, rotate: -90 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={reducedMotion ? {} : { scale: 0, rotate: 90 }}
      transition={SPRING_PRESETS.snappy}
    >
      light_mode
    </motion.span>
  );

  const moonIcon = (
    <motion.span
      className="material-symbols-outlined text-[20px]"
      initial={reducedMotion ? {} : { scale: 0, rotate: 90 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={reducedMotion ? {} : { scale: 0, rotate: -90 }}
      transition={SPRING_PRESETS.snappy}
    >
      dark_mode
    </motion.span>
  );

  // Simple icon button variant
  if (variant === "icon") {
    return (
      <motion.button
        onClick={toggleTheme}
        className={cn(
          "w-10 h-10 flex items-center justify-center rounded-xl",
          "text-foreground-muted hover:text-foreground",
          "hover:bg-background-secondary/80",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          "transition-all duration-200",
          className
        )}
        whileHover={reducedMotion ? undefined : { scale: 1.05 }}
        whileTap={reducedMotion ? undefined : { scale: 0.95 }}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              className="text-amber-400"
              initial={reducedMotion ? {} : { scale: 0, rotate: 90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={reducedMotion ? {} : { scale: 0, rotate: -90 }}
              transition={SPRING_PRESETS.snappy}
            >
              <span className="material-symbols-outlined text-[22px]">dark_mode</span>
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              className="text-amber-500"
              initial={reducedMotion ? {} : { scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={reducedMotion ? {} : { scale: 0, rotate: 90 }}
              transition={SPRING_PRESETS.snappy}
            >
              <span className="material-symbols-outlined text-[22px]">light_mode</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    );
  }

  // Button with label variant
  if (variant === "button") {
    return (
      <motion.button
        onClick={toggleTheme}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg",
          "text-foreground-secondary hover:text-foreground",
          "hover:bg-background-tertiary",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          "transition-colors",
          className
        )}
        whileHover={reducedMotion ? undefined : { scale: 1.02 }}
        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <span key="moon">{moonIcon}</span>
          ) : (
            <span key="sun">{sunIcon}</span>
          )}
        </AnimatePresence>
        {showLabel && (
          <span className="text-sm">{isDark ? "Dark" : "Light"}</span>
        )}
      </motion.button>
    );
  }

  // Dropdown variant with all options
  const themeOptions: { value: Theme; label: string; icon: string }[] = [
    { value: "light", label: "Light", icon: "light_mode" },
    { value: "dark", label: "Dark", icon: "dark_mode" },
    { value: "system", label: "System", icon: "computer" },
  ];

  return (
    <DropdownMenu
      trigger={
        <motion.div
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer",
            "text-foreground-secondary hover:text-foreground",
            "hover:bg-background-tertiary",
            "transition-colors",
            className
          )}
          whileHover={reducedMotion ? undefined : { scale: 1.02 }}
          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <span key="moon">{moonIcon}</span>
            ) : (
              <span key="sun">{sunIcon}</span>
            )}
          </AnimatePresence>
          {showLabel && (
            <>
              <span className="text-sm">
                {theme === "system"
                  ? "System"
                  : theme === "dark"
                  ? "Dark"
                  : "Light"}
              </span>
              <span className="material-symbols-outlined text-[16px] text-foreground-muted">
                expand_more
              </span>
            </>
          )}
        </motion.div>
      }
      position="bottom-end"
    >
      <DropdownMenuLabel>Theme</DropdownMenuLabel>
      <DropdownMenuSeparator />
      {themeOptions.map((option) => (
        <DropdownMenuItem
          key={option.value}
          icon={option.icon}
          onClick={() => setTheme(option.value)}
        >
          <span className="flex items-center gap-2">
            {option.label}
            {theme === option.value && (
              <span className="material-symbols-outlined text-[16px] text-accent">
                check
              </span>
            )}
          </span>
        </DropdownMenuItem>
      ))}
    </DropdownMenu>
  );
}

export default ThemeToggle;
