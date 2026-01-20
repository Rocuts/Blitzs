"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  PanInfo,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Snap points as percentages of viewport height
export type SnapPoint = "closed" | "peek" | "half" | "full";

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  description?: string;
  initialSnap?: Exclude<SnapPoint, "closed">;
  snapPoints?: Exclude<SnapPoint, "closed">[];
  showHandle?: boolean;
  showClose?: boolean;
  className?: string;
  contentClassName?: string;
  expandToFullOnDrag?: boolean;
}

const SNAP_HEIGHTS: Record<SnapPoint, number> = {
  closed: 0,
  peek: 25,
  half: 50,
  full: 90,
};

const VELOCITY_THRESHOLD = 500;

export function BottomSheet({
  open,
  onClose,
  children,
  title,
  description,
  initialSnap = "half",
  snapPoints = ["peek", "half", "full"],
  showHandle = true,
  showClose = true,
  className,
  contentClassName,
  expandToFullOnDrag = true,
}: BottomSheetProps) {
  const [currentSnap, setCurrentSnap] = useState<SnapPoint>(initialSnap);
  const sheetRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, 300], [1, 0]);

  // Reset snap when opened
  useEffect(() => {
    if (open) {
      setCurrentSnap(initialSnap);
      y.set(0);
    }
  }, [open, initialSnap, y]);

  // Focus management
  useEffect(() => {
    if (open) {
      const previouslyFocused = document.activeElement as HTMLElement;
      sheetRef.current?.focus();

      return () => {
        previouslyFocused?.focus();
      };
    }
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

  // Get current height percentage
  const getCurrentHeight = () => SNAP_HEIGHTS[currentSnap];

  // Find nearest snap point based on drag position
  const findNearestSnap = (
    currentY: number,
    velocity: number
  ): SnapPoint => {
    const viewportHeight = window.innerHeight;
    const currentHeight = getCurrentHeight();
    const draggedHeight = currentHeight - (currentY / viewportHeight) * 100;

    // Check if should close
    if (velocity > VELOCITY_THRESHOLD || draggedHeight < 15) {
      return "closed";
    }

    // Check velocity direction for expansion/collapse
    if (velocity < -VELOCITY_THRESHOLD && expandToFullOnDrag) {
      // Swiping up fast - expand
      const higherSnaps = snapPoints.filter(
        (s) => SNAP_HEIGHTS[s] > currentHeight
      );
      if (higherSnaps.length > 0) {
        return higherSnaps[0];
      }
    } else if (velocity > VELOCITY_THRESHOLD / 2) {
      // Swiping down - collapse
      const lowerSnaps = snapPoints
        .filter((s) => SNAP_HEIGHTS[s] < currentHeight)
        .reverse();
      if (lowerSnaps.length > 0) {
        return lowerSnaps[0];
      }
      return "closed";
    }

    // Find nearest snap point
    let nearestSnap: SnapPoint = currentSnap;
    let minDistance = Infinity;

    snapPoints.forEach((snap) => {
      const snapHeight = SNAP_HEIGHTS[snap];
      const distance = Math.abs(draggedHeight - snapHeight);
      if (distance < minDistance) {
        minDistance = distance;
        nearestSnap = snap;
      }
    });

    return nearestSnap;
  };

  // Handle drag end
  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (reducedMotion) return;

    const newSnap = findNearestSnap(info.offset.y, info.velocity.y);

    if (newSnap === "closed") {
      onClose();
    } else {
      setCurrentSnap(newSnap);
    }

    y.set(0);
  };

  // Snap point indicators
  const renderSnapIndicators = () => {
    if (snapPoints.length <= 1) return null;

    return (
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
        {snapPoints.map((snap) => (
          <button
            key={snap}
            onClick={() => setCurrentSnap(snap)}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              currentSnap === snap
                ? "bg-accent scale-125"
                : "bg-foreground-muted/30 hover:bg-foreground-muted/50"
            )}
            aria-label={`Snap to ${snap}`}
          />
        ))}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className={cn("fixed inset-0 z-50", className)}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "bottom-sheet-title" : undefined}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={reducedMotion ? undefined : { opacity: backdropOpacity }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          />

          {/* Sheet */}
          <motion.div
            ref={sheetRef}
            tabIndex={-1}
            className={cn(
              "absolute bottom-0 left-0 right-0",
              "bg-background-secondary rounded-t-2xl shadow-xl",
              "focus:outline-none flex flex-col",
              contentClassName
            )}
            style={{ y }}
            initial={reducedMotion ? { opacity: 0 } : { y: "100%" }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { y: 0, height: `${getCurrentHeight()}vh` }
            }
            exit={reducedMotion ? { opacity: 0 } : { y: "100%" }}
            transition={SPRING_PRESETS.gentle}
            drag={reducedMotion ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.1, bottom: 0.5 }}
            onDragEnd={handleDragEnd}
          >
            {/* Handle */}
            {showHandle && (
              <div className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
                <motion.div
                  className="w-12 h-1.5 rounded-full bg-foreground-muted/30"
                  whileHover={reducedMotion ? undefined : { scale: 1.1 }}
                />
              </div>
            )}

            {/* Header */}
            {(title || showClose) && (
              <div className="flex items-start justify-between gap-4 px-4 py-3 border-b border-border-light">
                <div className="flex-1 min-w-0">
                  {title && (
                    <h2
                      id="bottom-sheet-title"
                      className="text-lg font-semibold text-foreground"
                    >
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="mt-1 text-sm text-foreground-secondary">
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
                    aria-label="Close"
                    whileHover={reducedMotion ? undefined : { scale: 1.1 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      close
                    </span>
                  </motion.button>
                )}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4 py-4 relative">
              {children}
              {renderSnapIndicators()}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// Hook for bottom sheet state
export function useBottomSheet(initialState = false) {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, open, close, toggle };
}
