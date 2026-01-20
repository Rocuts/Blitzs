"use client";

import {
  useState,
  useRef,
  useEffect,
  ReactNode,
  cloneElement,
  isValidElement,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type TooltipPosition = "top" | "bottom" | "left" | "right";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: TooltipPosition;
  delay?: number;
  className?: string;
  contentClassName?: string;
  disabled?: boolean;
  showArrow?: boolean;
}

interface Position {
  top: number;
  left: number;
}

const ARROW_SIZE = 6;
const OFFSET = 8;

export function Tooltip({
  content,
  children,
  position = "top",
  delay = 300,
  className,
  contentClassName,
  disabled = false,
  showArrow = true,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [actualPosition, setActualPosition] = useState<TooltipPosition>(position);
  const [coords, setCoords] = useState<Position>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reducedMotion = useReducedMotion();

  // Calculate position with collision detection
  const calculatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let finalPosition = position;
    let top = 0;
    let left = 0;

    // Calculate initial position
    const positions: Record<TooltipPosition, () => { top: number; left: number }> = {
      top: () => ({
        top: triggerRect.top - tooltipRect.height - OFFSET,
        left: triggerRect.left + (triggerRect.width - tooltipRect.width) / 2,
      }),
      bottom: () => ({
        top: triggerRect.bottom + OFFSET,
        left: triggerRect.left + (triggerRect.width - tooltipRect.width) / 2,
      }),
      left: () => ({
        top: triggerRect.top + (triggerRect.height - tooltipRect.height) / 2,
        left: triggerRect.left - tooltipRect.width - OFFSET,
      }),
      right: () => ({
        top: triggerRect.top + (triggerRect.height - tooltipRect.height) / 2,
        left: triggerRect.right + OFFSET,
      }),
    };

    const initialPos = positions[position]();
    top = initialPos.top;
    left = initialPos.left;

    // Collision detection and adjustment
    if (position === "top" && top < 0) {
      finalPosition = "bottom";
      const newPos = positions.bottom();
      top = newPos.top;
      left = newPos.left;
    } else if (position === "bottom" && top + tooltipRect.height > viewportHeight) {
      finalPosition = "top";
      const newPos = positions.top();
      top = newPos.top;
      left = newPos.left;
    } else if (position === "left" && left < 0) {
      finalPosition = "right";
      const newPos = positions.right();
      top = newPos.top;
      left = newPos.left;
    } else if (position === "right" && left + tooltipRect.width > viewportWidth) {
      finalPosition = "left";
      const newPos = positions.left();
      top = newPos.top;
      left = newPos.left;
    }

    // Horizontal boundary adjustment for top/bottom
    if (finalPosition === "top" || finalPosition === "bottom") {
      if (left < 8) left = 8;
      if (left + tooltipRect.width > viewportWidth - 8) {
        left = viewportWidth - tooltipRect.width - 8;
      }
    }

    // Vertical boundary adjustment for left/right
    if (finalPosition === "left" || finalPosition === "right") {
      if (top < 8) top = 8;
      if (top + tooltipRect.height > viewportHeight - 8) {
        top = viewportHeight - tooltipRect.height - 8;
      }
    }

    setActualPosition(finalPosition);
    setCoords({ top, left });
  };

  const showTooltip = () => {
    if (disabled) return;
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  // Recalculate position when visible
  useEffect(() => {
    if (isVisible) {
      calculatePosition();
      window.addEventListener("scroll", calculatePosition, true);
      window.addEventListener("resize", calculatePosition);
      return () => {
        window.removeEventListener("scroll", calculatePosition, true);
        window.removeEventListener("resize", calculatePosition);
      };
    }
  }, [isVisible, position]);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Animation variants
  const getAnimationVariants = () => {
    const distance = 4;
    const variants: Record<TooltipPosition, { initial: { opacity: number; x?: number; y?: number }; animate: { opacity: number; x?: number; y?: number } }> = {
      top: {
        initial: { opacity: 0, y: distance },
        animate: { opacity: 1, y: 0 },
      },
      bottom: {
        initial: { opacity: 0, y: -distance },
        animate: { opacity: 1, y: 0 },
      },
      left: {
        initial: { opacity: 0, x: distance },
        animate: { opacity: 1, x: 0 },
      },
      right: {
        initial: { opacity: 0, x: -distance },
        animate: { opacity: 1, x: 0 },
      },
    };
    return variants[actualPosition];
  };

  // Arrow position styles
  const arrowStyles: Record<TooltipPosition, string> = {
    top: "bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-t-background-secondary border-l-transparent border-r-transparent border-b-transparent",
    bottom: "top-0 left-1/2 -translate-x-1/2 -translate-y-full border-b-background-secondary border-l-transparent border-r-transparent border-t-transparent",
    left: "right-0 top-1/2 -translate-y-1/2 translate-x-full border-l-background-secondary border-t-transparent border-b-transparent border-r-transparent",
    right: "left-0 top-1/2 -translate-y-1/2 -translate-x-full border-r-background-secondary border-t-transparent border-b-transparent border-l-transparent",
  };

  // Clone children with ref and event handlers
  const trigger = isValidElement(children)
    ? cloneElement(children as React.ReactElement, {
        ref: triggerRef,
        onMouseEnter: (e: React.MouseEvent) => {
          showTooltip();
          (children as React.ReactElement<{ onMouseEnter?: (e: React.MouseEvent) => void }>).props.onMouseEnter?.(e);
        },
        onMouseLeave: (e: React.MouseEvent) => {
          hideTooltip();
          (children as React.ReactElement<{ onMouseLeave?: (e: React.MouseEvent) => void }>).props.onMouseLeave?.(e);
        },
        onFocus: (e: React.FocusEvent) => {
          showTooltip();
          (children as React.ReactElement<{ onFocus?: (e: React.FocusEvent) => void }>).props.onFocus?.(e);
        },
        onBlur: (e: React.FocusEvent) => {
          hideTooltip();
          (children as React.ReactElement<{ onBlur?: (e: React.FocusEvent) => void }>).props.onBlur?.(e);
        },
      } as Partial<unknown>)
    : children;

  const animation = getAnimationVariants();

  return (
    <>
      {trigger}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            ref={tooltipRef}
            role="tooltip"
            className={cn(
              "fixed z-[200] px-3 py-2 text-sm rounded-lg shadow-lg",
              "bg-background-secondary text-foreground border border-border-light",
              "max-w-xs",
              className
            )}
            style={{
              top: coords.top,
              left: coords.left,
            }}
            initial={reducedMotion ? { opacity: 0 } : animation.initial}
            animate={reducedMotion ? { opacity: 1 } : animation.animate}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <div className={contentClassName}>{content}</div>
            {showArrow && (
              <div
                className={cn(
                  "absolute w-0 h-0 border-solid",
                  arrowStyles[actualPosition]
                )}
                style={{
                  borderWidth: ARROW_SIZE,
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Simple tooltip wrapper for common use case
export function TooltipTrigger({
  content,
  children,
  ...props
}: TooltipProps & { children: ReactNode }) {
  return (
    <Tooltip content={content} {...props}>
      <span className="inline-flex">{children}</span>
    </Tooltip>
  );
}
