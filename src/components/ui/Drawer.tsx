"use client";

import { useState, useEffect, useRef, useCallback, ReactNode } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type DrawerPosition = "left" | "right" | "bottom";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  position?: DrawerPosition;
  title?: string;
  description?: string;
  showClose?: boolean;
  className?: string;
  contentClassName?: string;
  swipeToClose?: boolean;
}

const SWIPE_THRESHOLD = 100;
const VELOCITY_THRESHOLD = 500;

export function Drawer({
  open,
  onClose,
  children,
  position = "right",
  title,
  description,
  showClose = true,
  className,
  contentClassName,
  swipeToClose = true,
}: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Focus management
  useEffect(() => {
    if (open) {
      const previouslyFocused = document.activeElement as HTMLElement;
      drawerRef.current?.focus();

      return () => {
        previouslyFocused?.focus();
      };
    }
  }, [open]);

  // Escape to close
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    },
    [open, onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Focus trap
  useEffect(() => {
    if (!open) return;

    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusableElements = drawer.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable?.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable?.focus();
        }
      }
    };

    drawer.addEventListener("keydown", handleTabKey);
    return () => drawer.removeEventListener("keydown", handleTabKey);
  }, [open]);

  // Prevent body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Swipe to close handler
  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!swipeToClose || reducedMotion) return;

    const shouldClose =
      (position === "left" && (info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -VELOCITY_THRESHOLD)) ||
      (position === "right" && (info.offset.x > SWIPE_THRESHOLD || info.velocity.x > VELOCITY_THRESHOLD)) ||
      (position === "bottom" && (info.offset.y > SWIPE_THRESHOLD || info.velocity.y > VELOCITY_THRESHOLD));

    if (shouldClose) {
      onClose();
    }
  };

  // Position-specific styles and animations
  const positionConfig: Record<
    DrawerPosition,
    {
      container: string;
      drawer: string;
      initial: { x?: string | number; y?: string | number };
      animate: { x?: number; y?: number };
      exit: { x?: string | number; y?: string | number };
      drag: "x" | "y";
      dragConstraints: { left?: number; right?: number; top?: number; bottom?: number };
    }
  > = {
    left: {
      container: "justify-start",
      drawer: "h-full w-full max-w-md",
      initial: { x: "-100%" },
      animate: { x: 0 },
      exit: { x: "-100%" },
      drag: "x",
      dragConstraints: { left: -300, right: 0 },
    },
    right: {
      container: "justify-end",
      drawer: "h-full w-full max-w-md",
      initial: { x: "100%" },
      animate: { x: 0 },
      exit: { x: "100%" },
      drag: "x",
      dragConstraints: { left: 0, right: 300 },
    },
    bottom: {
      container: "items-end",
      drawer: "w-full max-h-[90vh] rounded-t-2xl",
      initial: { y: "100%" },
      animate: { y: 0 },
      exit: { y: "100%" },
      drag: "y",
      dragConstraints: { top: 0, bottom: 300 },
    },
  };

  const config = positionConfig[position];

  return (
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            "fixed inset-0 z-50 flex",
            position === "bottom" ? "items-end" : "",
            config.container,
            className
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "drawer-title" : undefined}
          aria-describedby={description ? "drawer-description" : undefined}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <motion.div
            ref={drawerRef}
            tabIndex={-1}
            className={cn(
              "relative bg-background-secondary shadow-xl overflow-hidden flex flex-col",
              "focus:outline-none",
              config.drawer,
              contentClassName
            )}
            initial={reducedMotion ? { opacity: 0 } : config.initial}
            animate={reducedMotion ? { opacity: 1 } : config.animate}
            exit={reducedMotion ? { opacity: 0 } : config.exit}
            transition={SPRING_PRESETS.gentle}
            drag={swipeToClose && !reducedMotion ? config.drag : false}
            dragConstraints={config.dragConstraints}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
          >
            {/* Drag Handle (for bottom drawer) */}
            {position === "bottom" && swipeToClose && (
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-12 h-1.5 rounded-full bg-foreground-muted/30" />
              </div>
            )}

            {/* Header */}
            {(title || showClose) && (
              <div className="flex items-start justify-between gap-4 p-4 border-b border-border-light">
                <div className="flex-1 min-w-0">
                  {title && (
                    <h2
                      id="drawer-title"
                      className="text-lg font-semibold text-foreground"
                    >
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p
                      id="drawer-description"
                      className="mt-1 text-sm text-foreground-secondary"
                    >
                      {description}
                    </p>
                  )}
                </div>
                {showClose && (
                  <motion.button
                    onClick={onClose}
                    className={cn(
                      "p-2 rounded-lg text-foreground-muted",
                      "hover:text-foreground hover:bg-background-tertiary",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    )}
                    aria-label="Close drawer"
                    whileHover={!reducedMotion ? { scale: 1.1 } : undefined}
                    whileTap={!reducedMotion ? { scale: 0.9 } : undefined}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      close
                    </span>
                  </motion.button>
                )}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// Simple hook for drawer state
export function useDrawer(initialState = false) {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, open, close, toggle };
}

